"use client";

import { ArrowRight, Briefcase, MessageSquare } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import TaskCard from "@/components/ui/TaskCard";
import CounterInput from "@/components/ui/CounterInput";
import CheckRow from "@/components/ui/CheckRow";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatLongDate } from "@/lib/dates";
import {
  APPLICATION_STRETCH_TARGET,
  APPLICATION_TARGET,
  QUESTION_TARGET,
} from "@/lib/tasks";

function numericStatus(value, target) {
  if (value >= target) return "done";
  if (value > 0) return "started";
  return "idle";
}

function boolStatus(done, started) {
  if (done) return "done";
  if (started) return "started";
  return "idle";
}

export default function FocusSection({ record, setField, isToday, activeDate, goToToday }) {
  const applications = record.applications;
  const questions = record.interviewQuestions;

  const applicationsProgress = Math.min(
    100,
    Math.round((applications / APPLICATION_TARGET) * 100)
  );
  const questionsProgress = Math.min(
    100,
    Math.round((questions / QUESTION_TARGET) * 100)
  );

  const interviewStatus = boolStatus(
    questions >= QUESTION_TARGET && record.interviewPrepComplete,
    questions > 0 || record.interviewPrepComplete
  );

  const applicationMessage =
    applications >= APPLICATION_STRETCH_TARGET
      ? "Above target — a strong day."
      : applications >= APPLICATION_TARGET
        ? "Minimum reached. 20 is the stretch."
        : `${APPLICATION_TARGET - applications} more to reach the minimum.`;

  const questionMessage =
    questions >= QUESTION_TARGET
      ? "Question target reached."
      : `${QUESTION_TARGET - questions} more questions to go.`;

  return (
    <div>
      <SectionHeading
        eyebrow="Core trackers"
        title={isToday ? "Job search & interview prep" : "Editing an earlier day"}
        description={
          isToday
            ? "The daily numbers that move your job search forward."
            : "Update anything you missed. Everything here is saved to the selected date."
        }
      />

      {!isToday ? (
        <div className="mb-3.5 flex flex-col gap-3 rounded-2xl border border-warnBorder bg-warnBg px-4 py-3 text-[11px] text-warnFg sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-semibold">
              Editing {formatLongDate(activeDate, false)}.
            </span>{" "}
            Changes update this day&apos;s record.
          </p>
          <button
            type="button"
            onClick={goToToday}
            className="inline-flex min-h-[44px] items-center gap-1.5 self-start font-semibold text-warnFg underline-offset-4 transition-colors hover:text-ink hover:underline sm:min-h-0 sm:self-auto"
          >
            Return to today
            <ArrowRight size={14} />
          </button>
        </div>
      ) : null}

      <div className="grid gap-3.5 md:grid-cols-2 xl:gap-4">
        <TaskCard
          number="01"
          title="Job applications"
          description="Send tailored applications to roles that genuinely fit."
          icon={Briefcase}
          tone="forest"
          status={numericStatus(applications, APPLICATION_TARGET)}
        >
          <CounterInput
            id="applications"
            label="Applications sent"
            value={applications}
            target={APPLICATION_TARGET}
            onChange={(value) => setField("applications", value)}
          />
          <div className="mt-3 flex items-center justify-between gap-3 text-[9.5px]">
            <span className="font-medium text-muted">{applicationMessage}</span>
            <span className="font-semibold tabular-nums text-forest">
              {applicationsProgress}%
            </span>
          </div>
          <ProgressBar
            value={applicationsProgress}
            size="sm"
            label="Job application target progress"
            className="mt-2"
          />
          <p className="mt-2.5 text-[9px] font-medium text-muted/75">
            Daily range: {APPLICATION_TARGET}–{APPLICATION_STRETCH_TARGET} applications
          </p>
        </TaskCard>

        <TaskCard
          number="02"
          title="Interview preparation"
          description="Practice likely questions and rehearse your story out loud."
          icon={MessageSquare}
          tone="amber"
          status={interviewStatus}
        >
          <CounterInput
            id="interview-questions"
            label="Questions completed"
            value={questions}
            target={QUESTION_TARGET}
            onChange={(value) => setField("interviewQuestions", value)}
          />
          <div className="mt-3 flex items-center justify-between gap-3 text-[9.5px]">
            <span className="font-medium text-muted">{questionMessage}</span>
            <span className="font-semibold tabular-nums text-amberFg">
              {questionsProgress}%
            </span>
          </div>
          <ProgressBar
            value={questionsProgress}
            size="sm"
            label="Interview question target progress"
            barClassName="bg-amberFg"
            className="mt-2"
          />
          <div className="mt-3">
            <CheckRow
              title="Interview prep complete"
              description="Notes reviewed, answers rehearsed, or a mock interview done."
              checked={record.interviewPrepComplete}
              onChange={(value) => setField("interviewPrepComplete", value)}
            />
          </div>
        </TaskCard>
      </div>
    </div>
  );
}
