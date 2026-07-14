interface LedDisplayProps {
  value: number;
  label: string;
  colorClass?: string;
  decimals?: number;
}

function formatYen(value: number, decimals: number): string {
  return value.toLocaleString("ja-JP", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function sizeClassForDigits(digitCount: number): string {
  if (digitCount <= 6) return "text-4xl sm:text-5xl md:text-6xl";
  if (digitCount <= 9) return "text-3xl sm:text-4xl md:text-5xl";
  if (digitCount <= 12) return "text-2xl sm:text-3xl md:text-4xl";
  return "text-xl sm:text-2xl md:text-3xl";
}

export function LedDisplay({ value, label, colorClass = "text-amber-400", decimals = 0 }: LedDisplayProps) {
  const formatted = formatYen(value, decimals);
  const sizeClass = sizeClassForDigits(formatted.replace(/[^0-9]/g, "").length);

  return (
    <div className="rounded-lg border border-neutral-800 bg-black px-6 py-5 text-center">
      <div className="mb-2 text-xs tracking-widest text-neutral-500">{label}</div>
      <div
        className={`font-[family-name:var(--font-led)] tabular-nums whitespace-nowrap ${sizeClass} ${colorClass}`}
        style={{ textShadow: "0 0 8px currentColor, 0 0 20px currentColor" }}
      >
        ¥{formatted}
      </div>
    </div>
  );
}
