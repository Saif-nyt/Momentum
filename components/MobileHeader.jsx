"use client";

import Brand from "@/components/Brand";
import ProfileMenu from "@/components/ProfileMenu";
import { formatShortDate, toDateKey } from "@/lib/dates";

export default function MobileHeader({ user, settings, setTheme }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur-xl lg:hidden">
      <div className="flex h-[58px] items-center justify-between gap-3 px-4 sm:px-6">
        <Brand compact />
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted"
            suppressHydrationWarning
          >
            {formatShortDate(toDateKey())}
          </span>
          <ProfileMenu user={user} settings={settings} setTheme={setTheme} />
        </div>
      </div>
    </header>
  );
}
