import { useEffect, useState } from 'react';
import type { SectionId } from '../types/portfolio';
import { SECTION_ORDER } from './useScrollProgress';

/**
 * Tracks the currently visible portfolio section via IntersectionObserver
 * for accurate navbar link highlighting without polling.
 */
export function useActiveSection(): SectionId {
  const [activeSection, setActiveSection] = useState<SectionId>('hero');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const visibilityMap = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          if (SECTION_ORDER.includes(id)) {
            visibilityMap.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        }

        let bestId: SectionId = 'hero';
        let bestRatio = -1;
        for (const id of SECTION_ORDER) {
          const ratio = visibilityMap.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestRatio > 0) {
          setActiveSection(bestId);
        }
      },
      {
        rootMargin: '-28% 0px -42% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      },
    );

    for (const id of SECTION_ORDER) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return activeSection;
}
