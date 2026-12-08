"use client";

interface Props {
  cleanRecords: number;
  totalRecords: number;
  size?: number;
}

function getColor(pct: number): { stroke: string; text: string; label: string } {
  if (pct >= 90) return { stroke: "#16a34a", text: "text-green-700", label: "Healthy" };
  if (pct >= 70) return { stroke: "#d97706", text: "text-yellow-700", label: "Fair" };
  return { stroke: "#dc2626", text: "text-red-700", label: "Poor" };
}

export function HealthScoreRing({ cleanRecords, totalRecords, size = 72 }: Props) {
  const pct = totalRecords === 0 ? 100 : Math.round((cleanRecords / totalRecords) * 100);
  const { stroke, text, label } = getColor(pct);

  const strokeWidth = 6;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference * (pct / 100);
  const gap = circumference - filled;
  const center = size / 2;

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {/* SVG ring */}
      <svg
        width={size}
        height={size}
        style={{ transform: "rotate(-90deg)" }}
        aria-label={`Health score: ${pct}% — ${label}`}
        role="img"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={`${filled} ${gap}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.4s ease" }}
        />
      </svg>

      {/* Centered label overlay */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center ${text}`}>
        <span className="text-sm font-bold leading-none">{pct}%</span>
        <span className="text-[10px] leading-none mt-0.5 font-medium">{label}</span>
      </div>
    </div>
  );
}
