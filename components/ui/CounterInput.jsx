"use client";

import { Minus, Plus } from "lucide-react";

export default function CounterInput({
  id,
  label,
  value,
  target,
  onChange,
  max = 999,
}) {
  const count = Math.max(0, Math.min(max, Number(value) || 0));

  const update = (nextValue) => {
    onChange(Math.max(0, Math.min(max, Math.round(nextValue))));
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted"
      >
        {label}
      </label>
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-surface2 p-1.5">
        <button
          type="button"
          onClick={() => update(count - 1)}
          disabled={count <= 0}
          aria-label={`Decrease ${label}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-muted transition-colors hover:border-muted/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
        >
          <Minus size={14} strokeWidth={2} />
        </button>
        <div className="flex min-w-0 flex-1 items-baseline justify-center gap-1">
          <input
            id={id}
            type="number"
            min="0"
            max={max}
            inputMode="numeric"
            value={count}
            onChange={(event) => {
              const raw = event.target.value;
              update(raw === "" ? 0 : Number(raw));
            }}
            aria-label={label}
            className="w-14 appearance-none bg-transparent text-center text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink outline-none focus-visible:outline-none"
          />
          <span className="text-[11px] font-medium text-muted">/ {target}</span>
        </div>
        <button
          type="button"
          onClick={() => update(count + 1)}
          disabled={count >= max}
          aria-label={`Increase ${label}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-muted transition-colors hover:border-muted/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
        >
          <Plus size={14} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
