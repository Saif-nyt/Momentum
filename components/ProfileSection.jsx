"use client";

import { CalendarDays, Check, Mail, Moon, ShieldCheck, Sun, UserRound } from "lucide-react";
import SaveStatus from "@/components/SaveStatus";
import SignOutButton from "@/components/SignOutButton";
import { formatLongDate, toDateKey } from "@/lib/dates";

function formatMemberSince(createdAt) {
  if (!createdAt) return "—";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "—";
  return formatLongDate(toDateKey(date), true);
}

export default function ProfileSection({ user, settings, setTheme, saveState }) {
  const isDark = settings?.theme === "dark";
  const initial = (user?.name || user?.email || "M").slice(0, 1).toUpperCase();

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-hero text-[20px] font-semibold text-lime">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-semibold tracking-[-0.015em] text-ink">
              {user?.name || "Your account"}
            </p>
            <p className="mt-0.5 hidden truncate text-[12px] text-muted sm:block">
              {user?.email}
            </p>
          </div>
          <SaveStatus compact state={saveState} />
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
            <Mail size={15} className="shrink-0 text-muted" />
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                Email
              </p>
              <p className="truncate text-[11.5px] font-medium text-ink">{user?.email || "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
            <CalendarDays size={15} className="shrink-0 text-muted" />
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                Member since
              </p>
              <p className="truncate text-[11.5px] font-medium text-ink">
                {formatMemberSince(user?.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
            <ShieldCheck size={15} className="shrink-0 text-muted" />
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                Sign-in method
              </p>
              <p className="truncate text-[11.5px] font-medium text-ink">Email &amp; password</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
            <UserRound size={15} className="shrink-0 text-muted" />
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                Privacy
              </p>
              <p className="truncate text-[11.5px] font-medium text-ink">
                Private to your account
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest/75">
          Appearance
        </p>
        <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-ink">
          Theme preference
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Your choice is saved to your account and applied on every device.
        </p>

        <div
          className="mt-3 grid grid-cols-2 gap-2"
          role="group"
          aria-label="Theme preference"
        >
          <button
            type="button"
            onClick={() => setTheme("light")}
            aria-pressed={!isDark}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-colors ${
              !isDark
                ? "border-forest/30 bg-forest-soft text-forest"
                : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            <Sun size={16} /> Light
            {!isDark ? <Check size={13} /> : null}
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            aria-pressed={isDark}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-colors ${
              isDark
                ? "border-forest/30 bg-forest-soft text-forest"
                : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            <Moon size={16} /> Dark
            {isDark ? <Check size={13} /> : null}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-forest/75">
          Account
        </p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[11px] leading-relaxed text-muted">
            Signing out ends this session on this device.
          </p>
          <SignOutButton className="shrink-0 rounded-full border border-line bg-surface px-4 py-2.5 text-[12px] text-ink hover:border-dangerFg/40 hover:text-dangerFg" />
        </div>
      </div>
    </div>
  );
}
