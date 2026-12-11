import SaveStatus from "@/components/SaveStatus";
import { formatHeaderDate } from "@/lib/dates";

export default function Header({ greeting, saveState, userName }) {
  const firstName = (userName || "").trim().split(" ")[0];
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-forest" />
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted" suppressHydrationWarning>
            {formatHeaderDate()}
          </p>
        </div>
        <h1 className="mt-2 font-display text-[34px] leading-[0.98] tracking-[-0.018em] text-ink sm:mt-3 sm:text-[48px] lg:text-[57px]">
          {greeting}
          {firstName ? `, ${firstName}` : ""}
          <span className="text-forest">.</span>
        </h1>
        <p className="mt-2 max-w-xl text-[12px] leading-5 text-muted sm:mt-3 sm:text-[12.5px] sm:leading-6">
          A clear view of the work that moves your developer journey forward.
        </p>
      </div>

      <div className="hidden self-start pt-1 sm:block">
        <SaveStatus state={saveState} />
      </div>
    </header>
  );
}
