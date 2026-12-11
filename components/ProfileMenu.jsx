"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Sun, UserRound } from "lucide-react";
import SignOutButton from "@/components/SignOutButton";

export default function ProfileMenu({ user, settings, setTheme }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const initial = (user?.name || user?.email || "M").slice(0, 1).toUpperCase();
  const isDark = settings?.theme === "dark";

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-[12px] font-semibold text-ink transition-colors hover:border-forest/40"
      >
        {initial}
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-line bg-card shadow-float"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-[13px] font-semibold text-ink">
              {user?.name || "Your account"}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted">{user?.email}</p>
          </div>

          <a
            role="menuitem"
            href="#profile"
            onClick={() => setOpen(false)}
            className="flex min-h-[44px] items-center gap-2.5 px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface"
          >
            <UserRound size={15} className="text-muted" /> Profile & settings
          </a>

          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setTheme(isDark ? "light" : "dark");
              setOpen(false);
            }}
            className="flex min-h-[44px] w-full items-center gap-2.5 px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface"
          >
            {isDark ? (
              <Sun size={15} className="text-muted" />
            ) : (
              <Moon size={15} className="text-muted" />
            )}
            {isDark ? "Switch to light" : "Switch to dark"}
          </button>

          <div className="flex min-h-[44px] items-center gap-2.5 border-t border-line px-4 text-[12.5px] font-medium text-ink">
            <SignOutButton className="w-full text-[12.5px] text-ink hover:text-dangerFg" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
