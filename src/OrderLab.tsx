import { useState } from "react";

type Order =
  | { status: "draft" }
  | { status: "pending" }
  | { status: "sent"; trackingId: string };

// This demo receives a known status from the select and an untrusted CSV cell.
function parseRow(status: Order["status"], cell: string): Order | null {
  if (status !== "sent") return { status };
  const trackingId = cell.trim();
  return trackingId ? { status, trackingId } : null;
}

export function OrderLab({ vi }: { vi: boolean }) {
  const [status, setStatus] = useState<Order["status"]>("sent");
  const [cell, setCell] = useState("");
  const order = parseRow(status, cell);
  const noLink = vi ? "Lưu nháp · Ẩn liên kết" : "Save draft · Hide link";
  const waiting = vi ? "Đã nhận · Đợi mã" : "Accepted · Awaiting ID";
  const path = (id: string) => "/track/" + encodeURIComponent(id);
  const withoutCheck =
    status === "sent"
      ? path(cell || "undefined")
      : status === "draft"
        ? noLink
        : waiting;
  const checked = !order
    ? vi
      ? "Từ chối dòng 8 · Thiếu mã"
      : "Reject row 8 · Missing ID"
    : order.status === "sent"
      ? path(order.trackingId)
      : order.status === "draft"
        ? noLink
        : waiting;
  return (
    <fieldset className="orderLab">
      <legend>
        {vi ? "Thử nhập dòng CSV số 8" : "Try importing CSV row 8"}
      </legend>
      <div>
        <label>
          {vi ? "Trạng thái" : "Status"}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Order["status"])}
          >
            <option value="sent">{vi ? "Đã gửi" : "Sent"}</option>
            <option value="pending">
              {vi ? "Đang chờ mã" : "Awaiting ID"}
            </option>
            <option value="draft">{vi ? "Bản nháp" : "Draft"}</option>
          </select>
        </label>
        <label>
          {vi ? "Mã vận chuyển" : "Tracking ID"}
          <input
            value={cell}
            placeholder="ZX42"
            maxLength={32}
            onChange={(e) => setCell(e.target.value)}
          />
        </label>
      </div>
      <output aria-live="polite" aria-atomic="true">
        <span>
          {vi ? "Tin dữ liệu đầu vào" : "Trust the row"}
          <strong>{withoutCheck}</strong>
        </span>
        <span>
          {vi ? "Kiểm tra trước khi lưu" : "Validate before saving"}
          <strong>{checked}</strong>
        </span>
      </output>
      <small>
        {vi
          ? "Để trống, thử ba dấu cách rồi nhập ZX42. Điều gì thay đổi khi chọn “Đang chờ mã”?"
          : "Leave it blank, try three spaces, then enter ZX42. What changes if you choose “Awaiting ID”?"}
      </small>
    </fieldset>
  );
}
