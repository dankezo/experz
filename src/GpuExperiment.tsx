import { useState } from "react";

import type { Lang } from "./ui";

const labels = {
  en: [
    "1,000 samples per step",
    "Simulated data",
    "Compute",
    "Sync wait",
    "Wait time for two GPUs",
    "Same speed",
    "{n}× faster",
    "{n}% longer",
    "Same GPU cost",
    "GPU cost up {n}%",
    "Reset to 30 ms",
  ],
  vi: [
    "Thử trên cùng 1.000 mẫu mỗi bước",
    "Số liệu giả định",
    "Tính toán",
    "Chờ đồng bộ",
    "Thời gian chờ của nhóm hai GPU",
    "Cùng tốc độ",
    "Nhanh gấp {n} lần",
    "Mất thêm {n}% thời gian",
    "Chi phí GPU giữ nguyên",
    "Chi phí GPU tăng {n}%",
    "Đặt lại về 30 ms",
  ],
  fr: [
    "1 000 exemples par étape",
    "Simulation",
    "Calcul",
    "Synchro",
    "Attente pour deux GPU",
    "Même vitesse",
    "{n} fois plus rapide",
    "{n} % de temps en plus",
    "Coût GPU inchangé",
    "Coût GPU en hausse de {n} %",
    "Rétablir 30 ms",
  ],
  es: [
    "1000 muestras por paso",
    "Simulación",
    "Cálculo",
    "Sincronización",
    "Espera con dos GPU",
    "Misma velocidad",
    "Velocidad × {n}",
    "{n} % más de tiempo",
    "Mismo coste de GPU",
    "El coste de GPU sube un {n} %",
    "Volver a 30 ms",
  ],
  ru: [
    "1000 примеров на шаг",
    "Симуляция",
    "Расчёт",
    "Ожидание",
    "Ожидание для двух GPU",
    "Та же скорость",
    "Ускорение в {n} раза",
    "На {n}% дольше",
    "Та же стоимость GPU",
    "Расходы на GPU выросли на {n}%",
    "Вернуть 30 мс",
  ],
  zh: [
    "每步 1,000 个样本",
    "模拟数据",
    "计算",
    "等待同步",
    "双 GPU 同步等待时间",
    "速度相同",
    "速度为原来的 {n} 倍",
    "耗时增加 {n}%",
    "GPU 成本不变",
    "GPU 成本增加 {n}%",
    "重设为 30 毫秒",
  ],
  ja: [
    "1 ステップあたり 1,000 サンプル",
    "仮想データ",
    "計算",
    "同期待ち",
    "GPU 2 台の同期待ち時間",
    "同じ速度",
    "速度は {n} 倍",
    "時間が {n}% 増加",
    "GPU 費用は同じ",
    "GPU 費用が {n}% 増加",
    "30 ms に戻す",
  ],
  ko: [
    "단계당 샘플 1,000개",
    "모의 데이터",
    "계산",
    "동기화 대기",
    "GPU 2대의 동기화 대기 시간",
    "같은 속도",
    "속도 {n}배",
    "시간 {n}% 증가",
    "GPU 비용 동일",
    "GPU 비용 {n}% 증가",
    "30ms로 재설정",
  ],
  fil: [
    "1,000 sample sa bawat hakbang",
    "Halimbawa",
    "Pagkalkula",
    "Paghihintay",
    "Oras ng paghihintay ng dalawang GPU",
    "Pareho ang bilis",
    "{n}× na mas mabilis",
    "Dagdag na {n}% na oras",
    "Pareho ang gastos sa GPU",
    "Tumaas nang {n}% ang gastos sa GPU",
    "Ibalik sa 30 ms",
  ],
  th: [
    "1,000 ตัวอย่างต่อขั้น",
    "ข้อมูลจำลอง",
    "คำนวณ",
    "รอซิงค์",
    "เวลารอซิงค์ของ GPU สองตัว",
    "เร็วเท่าเดิม",
    "เร็วขึ้น {n} เท่า",
    "ใช้เวลาเพิ่ม {n}%",
    "ค่า GPU เท่าเดิม",
    "ค่า GPU เพิ่มขึ้น {n}%",
    "รีเซ็ตเป็น 30 ms",
  ],
};
export function GpuExperiment({ lang }: { lang: Lang }) {
  const t = labels[lang];
  const result = (id: number, n: number) =>
    t[id].replace("{n}", n.toLocaleString(lang, { maximumFractionDigits: 2 }));
  const [wait, setWait] = useState(30);
  const total = 50 + wait;
  return (
    <figure lang={lang} className="gpuExperiment">
      <figcaption>
        {t[0]} <small>{t[1]}</small>
      </figcaption>
      <div className="gpuKey">
        <span>{t[2]}</span>
        <span>{t[3]}</span>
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
        {t[4]}
        <output>{wait} ms</output>
        <input
          type="range"
          min={0}
          max={80}
          step={5}
          value={wait}
          aria-label={t[4]}
          aria-valuetext={wait + " ms"}
          onChange={(e) => setWait(+e.target.value)}
        />
      </label>
      <div className="gpuResult" aria-live="polite">
        <strong>
          {total === 100
            ? t[5]
            : total < 100
              ? result(6, 100 / total)
              : result(7, total - 100)}
        </strong>
        <span>{total === 50 ? t[8] : result(9, total * 2 - 100)}</span>
      </div>
      <button type="button" onClick={() => setWait(30)}>
        {t[10]}
      </button>
    </figure>
  );
}
