import Brand from "@/components/Brand";

const POINTS = [
  "Today's four priorities with one clear completion signal each.",
  "Learning tasks you define yourself — courses, practice, projects.",
  "Streaks, weekly completion and a history you can edit.",
];

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="flex min-h-screen flex-col bg-canvas">
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        <div className="mx-auto grid w-full max-w-[880px] gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-12">
          <section className="hidden lg:block">
            <Brand />
            <h1 className="mt-10 font-display text-[42px] leading-[1.05] tracking-[-0.02em] text-ink">
              Small daily signals.
              <br />
              Visible progress.
            </h1>
            <p className="mt-4 max-w-[340px] text-[12px] leading-relaxed text-muted">
              A calm dashboard for a full stack developer in progress — applications,
              interview prep, revision and the work you build.
            </p>

            <ul className="mt-7 space-y-2.5">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[11.5px] text-muted">
                  <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
                  {point}
                </li>
              ))}
            </ul>

            <p className="mt-8 inline-flex items-center gap-1.5 text-[9.5px] font-medium text-muted/80">
              <span className="h-1 w-1 rounded-full bg-forest" />
              Your progress is private to your account.
            </p>
          </section>

          <section className="rounded-[24px] border border-line bg-card p-6 shadow-card sm:p-7">
            <div className="mb-6">
              <Brand compact />
              <h2 className="mt-5 font-display text-[26px] leading-tight tracking-[-0.015em] text-ink">
                {title}
              </h2>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{description}</p>
            </div>
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
