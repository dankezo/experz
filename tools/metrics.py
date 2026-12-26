"""Refresh Hacker News points and YouTube views for reviewed public links."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json
import re
from urllib.parse import parse_qs, urlsplit, urlencode
from http.client import HTTPException
from public_web import fetch
from registry import ROOT, read_json

def platform(url):
    p = urlsplit(url)
    if p.hostname in ('youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'):
        video = parse_qs(p.query).get('v', [''])[0] if p.path == '/watch' else p.path.split('/')[-1]
        if re.fullmatch('[a-zA-Z0-9_-]{11}',video):
            return 'YouTube', 'https://www.youtube.com/watch?v=' + video
    if p.hostname and p.scheme=='https':
        return 'HN',url

def identity(url):
    p=urlsplit(url)
    host=(p.hostname or '').removeprefix('www.')
    if host=='twitter.com':host='x.com'
    return host + p.path.rstrip('/') + ('?'+p.query if p.query and host not in ['x.com','github.com'] else '')

def measure(source):
    site,url = source
    try:
        today=datetime.now(timezone.utc).date().isoformat()
        if site == 'HN':
            query=identity(url)
            term=query.split('/')[-1] if '/status/' in query else query
            api='https://hn.algolia.com/api/v1/search?'+urlencode(dict(query=term,tags="story",restrictSearchableAttributes="url",hitsPerPage=50))
            raw=fetch(api,robots={},limit=2_000_000)[0]
            hits=[h for h in json.loads(raw)['hits'] if h.get('url') and identity(h['url'])==query and h.get('points',0)>1]
            if not hits:return
            best=max(hits,key=lambda x:x['points'])
            return {'site':site,'points':best['points'],'measured':today,
                    'reference':'https://news.ycombinator.com/item?id='+best['objectID'],'source':url}
        else:
            raw = fetch(url,robots={},limit=6_000_000)[0]
            # Scope to this video's player, not recommendations.
            page=raw.decode('utf8',errors='replace')
            details=re.search(r'"videoDetails":(\{.*?\})\s*,\s*"[a-zA-Z]+":',page)
            if not details: return
            meta,_=json.JSONDecoder().raw_decode(page[details.start(1):])
            if meta.get('videoId') != url.split('=')[-1]: return
            views=meta['viewCount']
        if str(views).isdigit() and int(views)>0:
            return {'site':site,'views':int(views),'measured':datetime.now(timezone.utc).date().isoformat(),'reference':url}
    except (ValueError,KeyError,TypeError,HTTPException,OSError) as exc:
        print(site,url,str(exc)[:100])

def refresh_coverage():
    path = ROOT / 'data/press.json'
    rows = read_json(path)
    for row in rows:
        old = row.get('metric')
        if not old:
            continue
        if old['site'] == 'YouTube':
            if result := measure(('YouTube', row['url'])):
                row['metric'] = result
            continue
        match = re.fullmatch(r'https://news.ycombinator.com/item\?id=(\d+)', old['reference'])
        if not match:
            continue
        try:
            raw = fetch('https://hacker-news.firebaseio.com/v0/item/' + match[1] + '.json', robots={})[0]
            item = json.loads(raw)
            if (str(item['id']) == match[1] and item['type'] == 'story'
                    and identity(item['url']) == identity(row.get('original',row['url']))
                    and isinstance(item.get('score'),int)
                    and isinstance(item.get('descendants'),int)):
                old.update(points=item['score'],comments=item['descendants'],
                           measured=datetime.now(timezone.utc).date().isoformat())
        except (ValueError,KeyError,TypeError,HTTPException,OSError):
            continue
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=2)+'\n', encoding="utf8")

def run():
    refresh_coverage()
    target=ROOT/'data/metrics.json'
    old=read_json(target)
    sources={}
    for path in sorted((ROOT/'data/activity').glob('*.json')):
        for item in read_json(path):
            if source:=platform(item['url']): sources[item['id']]=source
    unique=list(dict.fromkeys(sources.values()))
    with ThreadPoolExecutor(3) as pool:
        counts=dict(zip(unique,pool.map(measure,unique)))
    result={}
    for key,source in sources.items():
        if counts[source]: result[key]=counts[source]
        elif old.get(key,{}).get('source',old.get(key,{}).get('reference'))==source[1]:result[key]=old[key]
    if result:
        target.write_text(json.dumps(result,ensure_ascii=False,indent=2,sort_keys=True)+'\n',encoding='utf8')
    print('Updated',sum(bool(v) for v in counts.values()),'of',len(unique),'measurable URLs. Total snapshots',len(result))

if __name__=='__main__':run()
