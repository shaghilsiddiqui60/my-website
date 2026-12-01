let activeAnimationFrame: number | null = null;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function smoothScrollTo(targetY: number, duration = 620): void {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedY = Math.max(0, Math.min(targetY, maxScroll));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, clampedY);
    return;
  }

  if (activeAnimationFrame !== null) {
    window.cancelAnimationFrame(activeAnimationFrame);
    activeAnimationFrame = null;
  }

  const startY = window.scrollY;
  const distance = clampedY - startY;
  if (Math.abs(distance) < 2) {
    window.scrollTo(0, clampedY);
    return;
  }

  let startTime: number | null = null;

  const step = (timestamp: number) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      activeAnimationFrame = window.requestAnimationFrame(step);
    } else {
      activeAnimationFrame = null;
    }
  };

  activeAnimationFrame = window.requestAnimationFrame(step);
}

export function smoothScrollToTop(): void {
  smoothScrollTo(0, 620);
}

export function smoothScrollToId(id: string, headerOffset = 76): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  const targetY = rect.top + window.scrollY - headerOffset;
  smoothScrollTo(targetY, 650);
  return true;
}

export function smoothScrollStep(direction: 'up' | 'down'): void {
  const sections = Array.from(document.querySelectorAll('main section[id], footer')) as HTMLElement[];
  const currentY = window.scrollY;
  const headerOffset = 76;

  if (sections.length > 0) {
    const anchors = [0, ...sections.map((s) => Math.max(0, s.getBoundingClientRect().top + currentY - headerOffset))];
    if (direction === 'down') {
      const next = anchors.find((y) => y > currentY + 40);
      if (next !== undefined) {
        smoothScrollTo(next, 600);
        return;
      }
      smoothScrollTo(document.documentElement.scrollHeight - window.innerHeight, 600);
      return;
    } else {
      const prev = [...anchors].reverse().find((y) => y < currentY - 40);
      if (prev !== undefined) {
        smoothScrollTo(prev, 600);
        return;
      }
      smoothScrollTo(0, 600);
      return;
    }
  }

  const delta = Math.round(window.innerHeight * 0.78);
  smoothScrollTo(direction === 'down' ? currentY + delta : currentY - delta, 560);
}
