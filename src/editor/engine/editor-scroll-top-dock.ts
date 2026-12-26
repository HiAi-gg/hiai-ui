export const DEFAULT_SCROLL_TOP_GAP_PX = 20;
export const DEFAULT_SCROLL_TOP_BUTTON_SIZE_PX = 40;

export type RectLike = {
  top: number;
  bottom: number;
  left: number;
  right: number;
};

export function computeScrollTopDockBottom({
  toolbarRect,
  viewportHeight,
  viewportWidth,
  gapPx = DEFAULT_SCROLL_TOP_GAP_PX,
  buttonSizePx = DEFAULT_SCROLL_TOP_BUTTON_SIZE_PX,
}: {
  toolbarRect: RectLike | null;
  viewportHeight: number;
  viewportWidth: number;
  gapPx?: number;
  buttonSizePx?: number;
}): number | null {
  if (!toolbarRect || viewportHeight <= 0 || viewportWidth <= 0) return null;
  if (toolbarRect.bottom <= toolbarRect.top) return null;

  // Only dock above the toolbar when it overlaps the lower-right scroll-to-top lane.
  const inLowerRightZone =
    toolbarRect.right > viewportWidth - 96 && toolbarRect.bottom > viewportHeight - 160;
  if (!inLowerRightZone) return null;

  const desired = Math.ceil(viewportHeight - toolbarRect.top + gapPx);
  const maxBottom = Math.max(24, viewportHeight - buttonSizePx - 72);
  return Math.max(24, Math.min(desired, maxBottom));
}

export function installEditorScrollTopDock(
  doc: Document = document,
  win: Window = window
): () => void {
  let observedToolbar: HTMLElement | null = null;
  let frame: number | null = null;

  const apply = () => {
    frame = null;
    const toolbar = doc.querySelector<HTMLElement>('.toolbar.floating-bar');
    if (toolbar !== observedToolbar) {
      if (observedToolbar) resizeObserver.unobserve(observedToolbar);
      observedToolbar = toolbar;
      if (observedToolbar) resizeObserver.observe(observedToolbar);
    }

    const viewportHeight = win.visualViewport?.height ?? win.innerHeight;
    const bottom = computeScrollTopDockBottom({
      toolbarRect: toolbar ? toolbar.getBoundingClientRect() : null,
      viewportHeight,
      viewportWidth: win.innerWidth,
    });

    if (bottom !== null) {
      doc.documentElement.setAttribute('data-dm-floating-toolbar', '');
      doc.documentElement.style.setProperty('--dm-scroll-top-editor-bottom', `${bottom}px`);
    } else {
      doc.documentElement.removeAttribute('data-dm-floating-toolbar');
      doc.documentElement.style.removeProperty('--dm-scroll-top-editor-bottom');
    }
  };

  const schedule = () => {
    if (frame !== null) return;
    frame = win.requestAnimationFrame(apply);
  };

  const resizeObserver = new ResizeObserver(schedule);
  const mutationObserver = new MutationObserver(schedule);
  mutationObserver.observe(doc.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style'],
  });
  win.addEventListener('resize', schedule, { passive: true });
  win.visualViewport?.addEventListener('resize', schedule, { passive: true });

  apply();

  return () => {
    if (frame !== null) {
      win.cancelAnimationFrame(frame);
      frame = null;
    }
    mutationObserver.disconnect();
    resizeObserver.disconnect();
    win.removeEventListener('resize', schedule);
    win.visualViewport?.removeEventListener('resize', schedule);
    doc.documentElement.removeAttribute('data-dm-floating-toolbar');
    doc.documentElement.style.removeProperty('--dm-scroll-top-editor-bottom');
  };
}
