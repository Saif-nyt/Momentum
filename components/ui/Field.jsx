"use client";

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </span>
      {children}
      {hint ? <span className="mt-1.5 block text-[10px] text-muted/80">{hint}</span> : null}
    </label>
  );
}

const baseInput =
  "w-full min-h-[44px] rounded-xl border border-line bg-surface2 px-3 py-2.5 text-[16px] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-forest/45 focus:bg-card sm:min-h-0 sm:text-[12.5px]";

export function TextInput({ className = "", ...props }) {
  return <input {...props} className={[baseInput, className].join(" ")} />;
}

export function TextArea({ className = "", rows = 3, ...props }) {
  return (
    <textarea
      {...props}
      rows={rows}
      className={[baseInput, "resize-none leading-relaxed", className].join(" ")}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select {...props} className={[baseInput, "pr-8", className].join(" ")}>
      {children}
    </select>
  );
}
