interface LedDisplayProps {
  value: number;
  label: string;
  colorClass?: string;
}

function formatYen(value: number): string {
  return Math.floor(value).toLocaleString("ja-JP");
}

export function LedDisplay({ value, label, colorClass = "text-amber-400" }: LedDisplayProps) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-black px-6 py-5 text-center">
      <div className="mb-2 text-xs tracking-widest text-neutral-500">{label}</div>
      <div
        className={`font-[family-name:var(--font-led)] text-4xl tabular-nums sm:text-5xl md:text-6xl ${colorClass}`}
        style={{ textShadow: "0 0 8px currentColor, 0 0 20px currentColor" }}
      >
        ¥{formatYen(value)}
      </div>
    </div>
  );
}
