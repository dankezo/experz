"""Bounded HTTPS fetches. Pin the validated IP while verifying TLS for the DNS name."""
import http.client
import ipaddress
import re
import socket
import ssl
import time
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.robotparser import RobotFileParser

BOT = "ExperzBot"
MAX_BODY = 5_000_000


def public_address(ip):
    addr = ipaddress.ip_address(ip)
    if addr.version == 6 and (addr.ipv4_mapped or addr.sixtofour or addr.teredo
                              or addr in ipaddress.ip_network("64:ff9b::/96")):
        return False
    return addr.is_global and not (addr.is_multicast or addr.is_reserved
                                   or getattr(addr, "is_site_local", False))


def check_url(url):
    if not isinstance(url, str) or len(url) > 4096 or re.search(r"[\s\\\x00-\x1f\x7f]", url):
        raise ValueError("Unsupported URL")
    p = urlsplit(url)
    host = p.hostname or ""
    if p.scheme != "https" or p.port not in (None, 443) or p.username is not None:
        raise ValueError("Only public HTTPS without credentials on port 443")
    if (not host or host.endswith((".local", ".internal", ".localhost")) or
            not re.fullmatch(r"[a-z0-9.-]+", host) or "." not in host):
        raise ValueError("Invalid public host")
    try:
        ip = ipaddress.ip_address(host)
    except ValueError:
        if not re.fullmatch(r"[a-z][a-z0-9-]*", host.split(".")[-1]):
            raise ValueError("Invalid host suffix")
    else:
        if not public_address(ip):
            raise ValueError("Non-public IP")
    return p


def resolve(host):
    addresses = [it[4][0] for it in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)]
    if not addresses or not all(map(public_address, addresses)):
        raise ValueError("Unsafe DNS resolution")
    return next((a for a in addresses if ":" not in a), addresses[0])


class PinnedConnection(http.client.HTTPSConnection):
    def connect(self):
        with socket.create_connection((resolve(self.host), 443), timeout=12) as raw:
            self.sock = self._context.wrap_socket(raw, server_hostname=self.host)


def request_once(url, method="GET", body=None, headers=None, limit=MAX_BODY):
    p = check_url(url)
    conn = PinnedConnection(p.hostname, timeout=12, context=ssl.create_default_context())
    try:
        endpoint = urlunsplit(("", "", p.path or "/", p.query, ""))
        conn.request(method, endpoint, body, {"User-Agent": BOT + "/1.0", **(headers or {})})
        resp = conn.getresponse()
        if resp.getheader("Content-Encoding", "identity").lower() != "identity":
            raise ValueError("Unsupported compression")
        deadline = time.monotonic() + 25
        data = bytearray()
        while True:
            chunk = resp.read1(65536)
            if not chunk:
                break
            data.extend(chunk)
            if len(data) > limit or time.monotonic() > deadline:
                raise ValueError("Response exceeded budget")
        return resp.status, {k.lower(): v for k, v in resp.getheaders()}, bytes(data)
    finally:
        conn.close()


def require_permission(url, cache):
    p = check_url(url)
    if p.hostname not in cache:
        code, _, data = request_once(f"https://{p.hostname}/robots.txt", limit=512000)
        rp = RobotFileParser()
        if code in (404, 410):
            rp.allow_all = True
        elif code == 200:
            rp.parse(data.decode("utf-8-sig").splitlines())
        else:
            raise ValueError(f"Cannot verify robots.txt ({code})")
        cache[p.hostname] = rp
    if not cache[p.hostname].can_fetch(BOT, url):
        raise ValueError("Blocked by robots.txt")


def fetch(url, *, robots=None, validators=None, limit=MAX_BODY):
    for _ in range(5):
        check_url(url)
        if robots is not None:
            require_permission(url, robots)
        code, headers, data = request_once(url, headers=validators, limit=limit)
        if code in (301, 302, 303, 307, 308):
            url = urljoin(url, headers["location"])
            validators = None
            continue
        if code == 304 and validators:
            return None, headers, url
        if code != 200:
            raise ValueError(f"HTTP {code}")
        return data, headers, url
    raise ValueError("Too many redirects")
