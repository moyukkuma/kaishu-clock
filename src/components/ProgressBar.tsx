interface ProgressBarProps {
  progressRate: number;
  segmentCount?: number;
}

export function ProgressBar({ progressRate, segmentCount = 40 }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, progressRate));
  const litSegments = Math.round((clamped / 100) * segmentCount);

  return (
    <div className="space-y-2">
      <div className="flex gap-[3px] rounded border border-neutral-800 bg-black p-2">
        {Array.from({ length: segmentCount }).map((_, i) => {
          const isLit = i < litSegments;
          return (
            <div
              key={i}
              className={`h-6 flex-1 rounded-sm ${
                isLit ? "bg-amber-400" : "bg-neutral-800"
              }`}
              style={isLit ? { boxShadow: "0 0 6px #fbbf24" } : undefined}
            />
          );
        })}
      </div>
      <div className="text-right font-[family-name:var(--font-led)] text-xl text-amber-400">
        {clamped.toFixed(2)}%
      </div>
    </div>
  );
}
