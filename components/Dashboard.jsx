"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import HistorySection from "@/components/HistorySection";
import FocusSection from "@/components/FocusSection";
import FocusTimer from "@/components/FocusTimer";
import LearningSection from "@/components/LearningSection";
import MobileHeader from "@/components/MobileHeader";
import MobileNav from "@/components/MobileNav";
import ProfileSection from "@/components/ProfileSection";
import ProgressHero from "@/components/ProgressHero";
import QuickAdd from "@/components/QuickAdd";
import SectionHeading from "@/components/SectionHeading";
import Sidebar from "@/components/Sidebar";
import StatsSection from "@/components/StatsSection";
import TasksSection from "@/components/TasksSection";
import TodayPriorities from "@/components/TodayPriorities";
import WeeklyOverview from "@/components/WeeklyOverview";
import { Button } from "@/components/ui/Button";
import { useTracker } from "@/hooks/useTracker";
import { formatShortDate, getGreeting } from "@/lib/dates";

function LoadingSkeleton() {
  return (
    <div className="lg:pl-[264px]">
      <main className="app-main mx-auto w-full max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-9 lg:pt-9 xl:px-11">
        <div className="h-4 w-40 rounded-full bg-line/70" />
        <div className="mt-3 h-9 w-64 rounded-xl bg-line/60" />
        <div className="mt-5 h-[236px] rounded-[26px] bg-track/70" />
        <div className="mt-3.5 grid gap-3.5 md:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-[200px] rounded-2xl border border-line bg-card p-4">
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-line/60" />
                <div className="space-y-1.5">
                  <span className="block h-2 w-16 rounded-full bg-line/70" />
                  <span className="block h-3 w-28 rounded-full bg-line/70" />
                </div>
              </div>
              <div className="mt-5 h-12 rounded-xl bg-surface" />
              <div className="mt-3 h-2 w-2/3 rounded-full bg-line/60" />
            </div>
          ))}
        </div>
        <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.16em] text-muted/70">
          Loading your progress…
        </p>
      </main>
    </div>
  );
}

function LoadError({ message, onRetry }) {
  return (
    <div className="lg:pl-[264px]">
      <main className="app-main mx-auto w-full max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-9 lg:pt-9 xl:px-11">
        <div className="rounded-[24px] border border-line bg-card p-6 shadow-card">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted/80">
            Something went wrong
          </p>
          <h2 className="mt-2 font-display text-[26px] leading-tight text-ink">
            We could not load your dashboard.
          </h2>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">{message}</p>
          <div className="mt-5 flex items-center gap-2">
            <Button onClick={onRetry}>Try again</Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Dashboard() {
  const tracker = useTracker();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const greeting = getGreeting();

  const openQuickAdd = () => setQuickAddOpen(true);

  const handleEditDay = (dateKey) => {
    tracker.editDate(dateKey);
    window.setTimeout(() => {
      document
        .getElementById("tasks")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  useEffect(() => {
    if (!tracker.actionError) return undefined;
    const timer = window.setTimeout(() => tracker.dismissError(), 6000);
    return () => window.clearTimeout(timer);
  }, [tracker.actionError, tracker.dismissError]);

  // Apply the saved preference once the account data is available.
  useEffect(() => {
    if (!tracker.hydrated) return;
    const theme = tracker.settings?.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("momentum.theme", theme);
    } catch {
      // Theme still applies for this session when storage is unavailable.
    }
  }, [tracker.hydrated, tracker.settings?.theme]);

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        completion={tracker.completion}
        statistics={tracker.statistics}
        saveState={tracker.saveState}
        isToday={tracker.isToday}
        user={tracker.user}
      />

      <MobileHeader
        user={tracker.user}
        settings={tracker.settings}
        setTheme={tracker.setTheme}
      />

      {tracker.loadError ? (
        <LoadError message={tracker.loadError} onRetry={tracker.reload} />
      ) : !tracker.hydrated ? (
        <LoadingSkeleton />
      ) : (
        <div className="lg:pl-[264px]">
          <main className="app-main mx-auto w-full max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-9 lg:pt-9 xl:px-11">
            {tracker.actionError ? (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-dangerBg px-3.5 py-2.5 text-[11px] text-dangerFg">
                <span>{tracker.actionError}</span>
                <button
                  type="button"
                  onClick={tracker.dismissError}
                  className="min-h-[44px] text-[10px] font-semibold underline-offset-2 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            ) : null}

            <section id="home" className="scroll-mt-20 lg:scroll-mt-8">
              <Header
                greeting={greeting}
                saveState={tracker.saveState}
                userName={tracker.user?.name}
              />

              <div className="mt-4 animate-fade-up sm:mt-6">
                <ProgressHero
                  completion={tracker.completion}
                  record={tracker.activeRecord}
                  isToday={tracker.isToday}
                  activeDate={tracker.activeDate}
                  statistics={tracker.statistics}
                  onQuickAdd={openQuickAdd}
                />
              </div>

              <div className="mt-3.5 animate-fade-up [animation-delay:80ms]">
                <TodayPriorities
                  completion={tracker.completion}
                  tasks={tracker.tasks}
                  record={tracker.activeRecord}
                  toggleTask={tracker.toggleTask}
                  onQuickAdd={openQuickAdd}
                  activeDateLabel={
                    tracker.isToday ? "Today" : formatShortDate(tracker.activeDate)
                  }
                />
              </div>

              <div className="mt-3.5 animate-fade-up [animation-delay:140ms]">
                <WeeklyOverview weekly={tracker.weekly} statistics={tracker.statistics} />
              </div>
            </section>

            <section id="tasks" className="mt-8 scroll-mt-20 space-y-3.5 lg:scroll-mt-8">
              <FocusSection
                record={tracker.activeRecord}
                setField={tracker.setField}
                isToday={tracker.isToday}
                activeDate={tracker.activeDate}
                goToToday={tracker.goToToday}
              />

              <TasksSection
                tasks={tracker.tasks}
                record={tracker.activeRecord}
                toggleTask={tracker.toggleTask}
                createTask={tracker.createTask}
                editTask={tracker.editTask}
                deleteTask={tracker.deleteTask}
                isToday={tracker.isToday}
                activeDate={tracker.activeDate}
              />

              <FocusTimer
                tasks={tracker.tasks}
                record={tracker.activeRecord}
                recordFocusSession={tracker.recordFocusSession}
                isToday={tracker.isToday}
                onQuickAdd={openQuickAdd}
              />
            </section>

            <section id="learning" className="mt-8 scroll-mt-20 lg:scroll-mt-8">
              <LearningSection
                record={tracker.activeRecord}
                setField={tracker.setField}
                learning={tracker.learning}
                toggleLearning={tracker.toggleLearning}
                createLearning={tracker.createLearning}
                editLearning={tracker.editLearning}
                deleteLearning={tracker.deleteLearning}
                isToday={tracker.isToday}
              />
            </section>

            <div className="mt-8 lg:mt-10">
              <HistorySection
                records={tracker.records}
                tasks={tracker.tasks}
                learning={tracker.learning}
                today={tracker.today}
                onEditDay={handleEditDay}
              />
            </div>

            <div className="mt-8 lg:mt-10">
              <StatsSection statistics={tracker.statistics} />
            </div>

            <section id="profile" className="mt-8 scroll-mt-20 lg:mt-10 lg:scroll-mt-8">
              <SectionHeading
                eyebrow="Account"
                title="Profile & settings"
                description="Your account details, appearance and session."
              />
              <ProfileSection
                user={tracker.user}
                settings={tracker.settings}
                setTheme={tracker.setTheme}
                saveState={tracker.saveState}
              />
            </section>

            <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-line pt-5 text-[9px] font-medium text-muted sm:flex-row sm:items-center">
              <p>Momentum · Built for daily consistency.</p>
              <p className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-forest" />
                Saved privately to your account.
              </p>
            </footer>
          </main>
        </div>
      )}

      <QuickAdd
        open={quickAddOpen}
        onOpen={openQuickAdd}
        onClose={() => setQuickAddOpen(false)}
        createTask={tracker.createTask}
      />
      <MobileNav />
    </div>
  );
}
