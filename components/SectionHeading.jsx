export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-forest/75">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-[29px] leading-none tracking-[-0.015em] text-ink sm:text-[34px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-2 max-w-xl text-[12px] leading-5 text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
