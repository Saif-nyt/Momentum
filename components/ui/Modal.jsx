"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ open, title, description, onClose, children }) {
  const panelRef = useRef(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);

  // Keep the latest close handler without re-running the focus/scroll effect
  // every time the parent re-renders with a new inline function.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onCloseRef.current?.();
    };

    const previousOverflow = document.body.style.overflow;
    const previousActive = document.activeElement;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    // Move focus into the sheet so keyboard users start in the form. Prefer a
    // form control over the header close button.
    const focusTimer = window.setTimeout(() => {
      const field = panelRef.current?.querySelector(
        "input:not([type=hidden]), select, textarea"
      );
      const fallback = panelRef.current?.querySelector("button");
      (field || fallback)?.focus({ preventScroll: true });
    }, 60);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousActive instanceof HTMLElement) previousActive.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef}
        className="animate-sheet-in sheet-safe relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-[24px] border border-line bg-card p-5 shadow-float sm:max-h-[85vh] sm:w-[440px] sm:max-w-[92vw] sm:rounded-[22px] sm:p-6 sm:pb-6"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 id={titleId} className="text-[17px] font-semibold tracking-[-0.015em] text-ink sm:text-[15px]">
              {title}
            </h3>
            {description ? (
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-ink sm:h-7 sm:w-7"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
