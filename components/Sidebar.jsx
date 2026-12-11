"use client";

import {
  BookOpen,
  BarChart3,
  Flame,
  History,
  Home,
  ListChecks,
  Sparkles,
  UserRound,
} from "lucide-react";
import Brand from "@/components/Brand";
import DailyRing from "@/components/DailyRing";
import SaveStatus from "@/components/SaveStatus";
import SignOutButton from "@/components/SignOutButton";
import ProgressBar from "@/components/ui/ProgressBar";
import { useActiveSection } from "@/hooks/useActiveSection";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "tasks", label: "My Tasks", icon: ListChecks },
  { id: "learning", label: "Learning", icon: BookOpen },
  { id: "history", label: "History", icon: History },
  { id: "insights", label: "Insights", icon: BarChart3 },
  { id: "profile", label: "Profile", icon: UserRound },
];

const SECTION_IDS = ["home", "tasks", "learning", "history", "insights", "profile"];

export default function Sidebar({
  completion,
  statistics,
  saveState,
  isToday,
  user,
}) {
  const activeSection = useActiveSection(SECTION_IDS);
  const remaining = completion.total - completion.completed;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-sidebar px-5 py-6 lg:flex">
      <div className="px-1">
        <Brand />
      </div>

      <div className="mt-8 flex-1">
        <p className="px-3 text-[9px] font-bold uppercase tracking-[0.17em] text-muted/75">
          Workspace
        </p>
        <nav className="mt-2.5 space-y-0.5" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`group flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-[12.5px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-card text-ink shadow-sm"
                    : "text-muted hover:bg-card/60 hover:text-ink"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon
                  size={16}
                  strokeWidth={isActive ? 2 : 1.8}
                  className={isActive ? "text-forest" : "text-muted/80"}
                />
                <span>{item.label}</span>
                {isActive ? (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-forest" />
                ) : null}
              </a>
            );
          })}
        </nav>
      </div>

      <div className="rounded-[22px] bg-hero p-4 text-white shadow-card">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/45">
            {isToday ? "Today's progress" : "Selected day"}
          </p>
          <Sparkles size={12} className="text-lime/80" />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <DailyRing
            percent={completion.percent}
            size={58}
            strokeWidth={4.5}
            textClassName="text-white"
          />
          <div className="min-w-0">
            <p className="text-[21px] font-semibold leading-none tracking-[-0.04em]">
              {completion.completed}
              <span className="text-[13px] font-normal text-white/35">
                {" "}
                / {completion.total}
              </span>
            </p>
            <p className="mt-1.5 text-[10px] text-white/45">tasks complete</p>
          </div>
        </div>

        <ProgressBar
          value={completion.percent}
          size="sm"
          label="Daily progress"
          trackClassName="bg-white/10"
          barClassName="bg-lime"
          className="mt-4"
        />

        <div className="mt-3 flex items-center justify-between text-[9px] font-medium text-white/40">
          <span>{remaining === 0 ? "Perfect day" : `${remaining} tasks left`}</span>
          <span className="inline-flex items-center gap-1">
            <Flame size={10} className="text-[#E8BC72]" />
            {statistics.currentStreak} day streak
          </span>
        </div>
      </div>

      <a
        href="#profile"
        className="mt-4 flex items-center gap-2.5 border-t border-line pt-4 transition-colors hover:opacity-80"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-card text-[10px] font-semibold text-ink">
          {(user?.name || user?.email || "M").slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-ink">
            {user?.name || "Personal dashboard"}
          </p>
          <p className="truncate text-[9px] text-muted">
            {user?.email || "Full stack journey"}
          </p>
        </div>
        <SaveStatus compact state={saveState} />
      </a>

      <div className="mt-2.5 flex items-center justify-end px-0.5">
        <SignOutButton />
      </div>
    </aside>
  );
}
