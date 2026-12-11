"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/ui/Modal";
import TaskForm from "@/components/ui/TaskForm";

export default function QuickAdd({ open, onOpen, onClose, createTask }) {
  const [fabVisible, setFabVisible] = useState(true);

  // The hero already offers a prominent add button, so the floating action only
  // appears once that button scrolls away. It steps aside again before the task
  // and learning sections, which have their own add buttons.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setFabVisible(y > 240 && y < 1100);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleCreate = async (values) => {
    const ok = await createTask(values);
    if (ok) onClose();
    return ok;
  };

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Quick add task"
        aria-hidden={!fabVisible}
        tabIndex={fabVisible ? 0 : -1}
        className={`fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-forest text-canvas shadow-float transition-all duration-200 active:scale-95 lg:hidden ${
          fabVisible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <Plus size={24} strokeWidth={2.2} />
      </button>

      <Modal
        open={open}
        title="Quick add"
        description="Capture it now. Add the details you need, nothing more."
        onClose={onClose}
      >
        <TaskForm
          mode="create"
          kind="task"
          variant="quick"
          onSubmit={handleCreate}
          onCancel={onClose}
        />
      </Modal>
    </>
  );
}
