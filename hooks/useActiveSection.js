"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which dashboard section is in view. Uses bounding boxes instead of
 * IntersectionObserver because the sections mount after the initial data load —
 * an observer attached on first render would have nothing to observe.
 */
export function useActiveSection(ids, initialId = "home") {
  const [activeSection, setActiveSection] = useState(initialId);
  const idsKey = ids.join("|");

  useEffect(() => {
    const sectionIds = idsKey.split("|");
    let frame = null;

    const update = () => {
      frame = null;
      const marker = window.innerHeight * 0.3;
      let current = null;

      sectionIds.forEach((id) => {
        const section = document.getElementById(id);
        if (!section) return;
        const rect = section.getBoundingClientRect();
        if (rect.top <= marker && rect.bottom > marker) current = id;
      });

      // Between sections, keep the last one that has scrolled past the marker.
      if (!current) {
        sectionIds.forEach((id) => {
          const section = document.getElementById(id);
          if (!section) return;
          if (section.getBoundingClientRect().top <= marker) current = id;
        });
      }

      // At the very bottom, highlight the final section (Profile).
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        current = sectionIds[sectionIds.length - 1];
      }

      if (current) {
        setActiveSection((previous) => (previous === current ? previous : current));
      }
    };

    const schedule = () => {
      if (frame != null) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    // Sections appear once the tracker has loaded; re-check when the DOM grows.
    const mutations = new MutationObserver(schedule);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mutations.disconnect();
      if (frame != null) window.cancelAnimationFrame(frame);
    };
  }, [idsKey]);

  return activeSection;
}
