"use client";

import { BookOpen, Home, ListChecks, UserRound } from "lucide-react";
import { useActiveSection } from "@/hooks/useActiveSection";

const ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "tasks", label: "My Tasks", icon: ListChecks },
  { id: "learning", label: "Learning", icon: BookOpen },
  { id: "profile", label: "Profile", icon: UserRound },
];

const SECTION_IDS = ["home", "tasks", "learning", "history", "insights", "profile"];

export default function MobileNav() {
  const activeSection = useActiveSection(SECTION_IDS);

  // History and insights live under Home for mobile highlighting.
  const activeId =
    activeSection === "history" || activeSection === "insights"
      ? "home"
      : activeSection;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-canvas/95 backdrop-blur-xl lg:hidden"
      aria-label="Primary navigation"
    >
      <div className="bottom-safe mx-auto grid max-w-md grid-cols-4 px-2 pt-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;

          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors duration-200 active:bg-line/40"
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
                  isActive ? "bg-forest-soft text-forest" : "text-muted"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
              </span>
              <span
                className={`text-[10px] leading-none tracking-[0.01em] ${
                  isActive ? "font-semibold text-forest" : "font-medium text-muted"
                }`}
              >
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
