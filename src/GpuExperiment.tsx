import { useState } from "react";

const decimal = (n: number) =>
  n.toLocaleString("vi", { maximumFractionDigits: 2 });

export function GpuExperiment() {
  const [wait, setWait] = useState(30);
  const total = 50 + wait;
  return (
    <figure className="gpuExperiment">
      <figcaption>
        Thử trên cùng 1.000 mẫu mỗi bước <small>Số liệu giả định</small>
      </figcaption>
      <div className="gpuKey">
        <span>Tính toán</span>
        <span>Chờ đồng bộ</span>
      </div>
      {[
        [1, 100, 0],
        [2, 50, wait],
      ].map(([count, compute, idle]) => (
        <div key={count} className="gpuBar">
          <b>{count} GPU</b>
          <div aria-hidden="true">
            <i style={{ width: compute / 1.3 + "%" }} />
            <i style={{ width: idle / 1.3 + "%" }} />
          </div>
          <span>{compute + idle} ms</span>
        </div>
      ))}
      <label>
        Thời gian chờ của nhóm hai GPU
        <output>{wait} ms</output>
        <input
          type="range"
          min={0}
          max={80}
          step={5}
          value={wait}
          aria-label="Thời gian chờ đồng bộ"
          aria-valuetext={wait + " ms"}
          onChange={(e) => setWait(+e.target.value)}
        />
      </label>
      <div className="gpuResult" aria-live="polite">
        <strong>
          {total === 100
            ? "Cùng tốc độ"
            : total < 100
              ? "Nhanh gấp " + decimal(100 / total) + " lần"
              : "Mất thêm " + (total - 100) + "% thời gian"}
        </strong>
        <span>
          {total === 50
            ? "Chi phí GPU giữ nguyên"
            : "Chi phí GPU tăng " + (total * 2 - 100) + "%"}
        </span>
      </div>
      <button type="button" onClick={() => setWait(30)}>
        Đặt lại về 30 ms
      </button>
    </figure>
  );
}
