# Momentum — Daily Progress Tracker

A small, focused dashboard for tracking daily progress toward becoming a full stack web developer and landing a job.

Built with **Next.js (App Router)**, **JavaScript/JSX**, **Tailwind CSS** and client-side **localStorage** persistence. No backend, no auth, no database.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## What's inside

- **Dashboard** — greeting, current date, overall completion %, progress bar, completed / total tasks and a message that changes with your progress.
- **Daily tasks** — four priorities with easy controls:
  - Job applications (target 15–20/day) with a number input and progress bar.
  - Interview preparation (target 20 questions/day) with a number input, progress bar and a completion checkbox.
  - React & Next.js revision, each with its own checkbox and per-area progress.
  - Crash course, coding practice and independent project, each tracked with a checkbox.
- **Daily history** — browse recorded days, jump between dates with the arrows or the date picker, view completion %, completed/incomplete checklist, application and question counts, then edit any past day.
- **Statistics** — total applications, total interview questions, current completion streak, weekly completion percentage and total productive days.

## How progress is calculated

Each day has **8 tasks**: applications ≥ 15, interview questions ≥ 20, interview prep checkbox, React revision, Next.js revision, crash course, coding practice and independent project. Completion % = completed tasks / 8.

- **Streak**: number of consecutive days ending today (or yesterday, if today is not finished) with 100% completion.
- **Weekly completion**: completed tasks over the last 7 days divided by 56 (7 × 8 tasks).
- **Productive day**: any recorded day with at least one task done or a recorded number.

## Data & persistence

Everything is stored in the browser under the localStorage key `momentum.daily-progress.v1` as `{ "YYYY-MM-DD": { ...dayRecord } }`.

- Changes are saved automatically (the header shows a subtle save indicator).
- Previous days are preserved; a new calendar day simply starts with an empty record.
- The app also notices when the calendar day changes while the tab stays open and switches to the new day.
- Clearing site data for this origin removes your history.

## Project structure

```
app/
  layout.js        fonts, metadata, global shell
  page.js          renders the dashboard
  globals.css      Tailwind layers + base styles
components/
  Dashboard.jsx    page composition
  Header.jsx, Sidebar.jsx, MobileHeader.jsx, MobileNav.jsx
  ProgressHero.jsx overall completion card
  FocusSection.jsx four daily priorities
  HistorySection.jsx date navigation + day detail + recent days
  StatsSection.jsx statistics cards
  DailyRing.jsx, SaveStatus.jsx, Brand.jsx, SectionHeading.jsx
  ui/              ProgressBar, CompletionBadge, TaskCard, CounterInput, CheckRow
hooks/
  useTracker.js    state, auto-save, day rollover
  useActiveSection.js  nav highlight
lib/
  dates.js         date keys, formatting, greetings
  tasks.js         task model, completion, statistics, messages
  storage.js       localStorage read/write
```
# Momentum
