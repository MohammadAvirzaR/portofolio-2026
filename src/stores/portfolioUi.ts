import { reactive } from 'vue';
import {
  ALL_ENTRIES,
  type DocumentationMediaItem,
  type PortfolioEntry,
} from '../data/portfolio';

export interface ToastItem {
  id: number;
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

export interface PortfolioUiState {
  modalId: string | null;
  modalTriggerEl: HTMLElement | null;
  modalClosing: boolean;
  paletteOpen: boolean;
  paletteQuery: string;
  paletteTriggerEl: HTMLElement | null;
  toasts: ToastItem[];
  motionPaused: boolean;
  resolvedMediaByEntryId: Record<string, DocumentationMediaItem[]>;
  lightboxOpen: boolean;
  lightboxClosing: boolean;
  lightboxItems: DocumentationMediaItem[];
  lightboxIndex: number;
  lightboxTriggerEl: HTMLElement | null;
}

/** Shared reactive UI state coordinating DocumentationModal, MediaLightbox, CommandPalette, ToastHost, and motion toggle. */
export const uiState = reactive<PortfolioUiState>({
  modalId: null,
  modalTriggerEl: null,
  modalClosing: false,
  paletteOpen: false,
  paletteQuery: '',
  paletteTriggerEl: null,
  toasts: [],
  motionPaused: false,
  resolvedMediaByEntryId: {},
  lightboxOpen: false,
  lightboxClosing: false,
  lightboxItems: [],
  lightboxIndex: 0,
  lightboxTriggerEl: null,
});

/** Check whether the user environment requests reduced motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const inertedElements = new Set<HTMLElement>();
const copyResetTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
let nextToastId = 1;
let activeCopyToastId: number | null = null;

/** Open the documentation modal for a valid entry id, storing the originating trigger for focus restoration. */
export function openModal(id: string, trigger?: HTMLElement | null): void {
  if (!ALL_ENTRIES.some((entry) => entry.id === id)) return;
  uiState.modalClosing = false;
  uiState.modalId = id;
  uiState.modalTriggerEl = trigger ?? null;
}

/** Clear active modal state once closing animation completes. */
export function closeModal(): void {
  uiState.modalId = null;
  uiState.modalClosing = false;
  uiState.modalTriggerEl = null;
}

/** Track in-flight modal FLIP exit animation state so triggers and backdrop transitions stay synchronized. */
export function setModalClosing(closing: boolean): void {
  uiState.modalClosing = closing;
}

/** Switch the currently viewed portfolio entry inside an already open modal. */
export function switchModalEntry(id: string): void {
  if (!ALL_ENTRIES.some((entry) => entry.id === id)) return;
  uiState.modalId = id;
}

/** Open the quick-index command palette without animation, recording the trigger element for Escape restoration. */
export function openPalette(trigger?: HTMLElement | null): void {
  const activeEl =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  uiState.paletteTriggerEl = trigger ?? activeEl;
  uiState.paletteQuery = '';
  uiState.paletteOpen = true;
}

/** Close the command palette and restore background inertness/focus only when no sibling overlay remains active. */
export function closePalette(restoreFocus = true): void {
  const trigger = uiState.paletteTriggerEl;
  uiState.paletteOpen = false;
  uiState.paletteTriggerEl = null;
  uiState.paletteQuery = '';
  releaseBackgroundInert();
  if (restoreFocus && trigger && trigger.isConnected) {
    trigger.focus({ preventScroll: true });
  }
}

/** Mark document.body children outside active overlay roots as inert for strict modal focus containment. */
export function syncBackgroundInert(
  activeOverlays: (HTMLElement | null)[] | HTMLElement | null
): void {
  if (typeof document === 'undefined' || !document.body) return;
  const candidates = Array.isArray(activeOverlays) ? activeOverlays : [activeOverlays];
  const activeRoots = candidates.filter((el): el is HTMLElement => el !== null);
  if (activeRoots.length === 0) {
    releaseBackgroundInert();
    return;
  }

  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement)) continue;
    const isOverlayHost = activeRoots.some(
      (overlay) => child === overlay || child.contains(overlay)
    );
    if (isOverlayHost) {
      if (inertedElements.has(child)) {
        child.inert = false;
        inertedElements.delete(child);
      }
      continue;
    }
    if (!child.inert) {
      child.inert = true;
      inertedElements.add(child);
    }
  }
}

/** Populate resolved build-time media catalog keyed by portfolio entry id. */
export function setResolvedMedia(map: Record<string, DocumentationMediaItem[]>): void {
  uiState.resolvedMediaByEntryId = { ...map };
}

/** Open the media lightbox viewer at a wrapped index, recording the originating trigger element. */
export function openLightbox(
  items: DocumentationMediaItem[],
  index = 0,
  trigger?: HTMLElement | null
): void {
  if (!items || items.length === 0) return;
  const count = items.length;
  const safeIndex = ((index % count) + count) % count;
  uiState.lightboxItems = [...items];
  uiState.lightboxIndex = safeIndex;
  uiState.lightboxTriggerEl = trigger ?? null;
  uiState.lightboxClosing = false;
  uiState.lightboxOpen = true;
}

/** Switch the active lightbox slide index with safe wrap-around bounds. */
export function setLightboxIndex(nextIndex: number): void {
  const count = uiState.lightboxItems.length;
  if (count === 0) return;
  uiState.lightboxIndex = ((nextIndex % count) + count) % count;
}

/** Track in-flight lightbox FLIP exit animation state cleanly. */
export function setLightboxClosing(closing: boolean): void {
  uiState.lightboxClosing = closing;
}

/** Close the media lightbox, restoring focus and releasing inertness only when no sibling overlay remains active. */
export function closeLightbox(restoreFocus = true): void {
  const trigger = uiState.lightboxTriggerEl;
  uiState.lightboxOpen = false;
  uiState.lightboxClosing = false;
  uiState.lightboxItems = [];
  uiState.lightboxIndex = 0;
  uiState.lightboxTriggerEl = null;
  releaseBackgroundInert();
  if (restoreFocus && trigger && trigger.isConnected) {
    trigger.focus({ preventScroll: true });
  }
}

/** Release inert state on previously locked background elements once all modal, palette, and lightbox overlays are closed. */
export function releaseBackgroundInert(force = false): void {
  if (typeof document === 'undefined') {
    inertedElements.clear();
    return;
  }
  if (
    !force &&
    (uiState.modalId !== null ||
      uiState.modalClosing ||
      uiState.paletteOpen ||
      uiState.lightboxOpen)
  ) {
    return;
  }
  for (const el of inertedElements) {
    el.inert = false;
  }
  inertedElements.clear();
}

/** Append a status toast item and return its numeric id. */
export function pushToast(payload: {
  message: string;
  actionLabel?: string;
  actionHref?: string;
}): number {
  const id = nextToastId++;
  uiState.toasts.push({
    id,
    message: payload.message,
    actionLabel: payload.actionLabel,
    actionHref: payload.actionHref,
  });
  return id;
}

/** Dismiss an active toast item by id. */
export function dismissToast(id: number): void {
  const index = uiState.toasts.findIndex((item) => item.id === id);
  if (index !== -1) {
    uiState.toasts.splice(index, 1);
  }
  if (activeCopyToastId === id) {
    activeCopyToastId = null;
  }
}

async function writeTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to temporary textarea when clipboard permission is unavailable
    }
  }

  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    textarea.remove();
    if (previousFocus && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
  }
  return copied;
}

/** Copy an email address via Clipboard API or textarea fallback, reset per-button copied state after 2s, and push a toast. */
export async function triggerCopyEmail(
  email: string,
  buttonEl?: HTMLElement | null
): Promise<boolean> {
  const copied = await writeTextToClipboard(email);
  if (!copied) {
    return false;
  }

  if (buttonEl) {
    const existingTimer = copyResetTimers.get(buttonEl);
    if (existingTimer !== undefined) {
      clearTimeout(existingTimer);
    }
    buttonEl.dataset.copied = 'true';
    const resetTimer = setTimeout(() => {
      delete buttonEl.dataset.copied;
      copyResetTimers.delete(buttonEl);
    }, 2000);
    copyResetTimers.set(buttonEl, resetTimer);
  }

  if (activeCopyToastId !== null) {
    dismissToast(activeCopyToastId);
  }
  activeCopyToastId = pushToast({
    message: `Copied ${email}`,
    actionLabel: 'Open mail app',
    actionHref: `mailto:${email}`,
  });

  return true;
}

/** Toggle global ambient card motion pause state and notify page listeners via DOM attributes and CustomEvent. */
export function toggleAmbientMotion(): boolean {
  uiState.motionPaused = !uiState.motionPaused;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute(
      'data-motion-paused',
      uiState.motionPaused ? 'true' : 'false'
    );
  }
  if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('avirza:motion-toggle', {
        detail: { paused: uiState.motionPaused },
      })
    );
  }
  return uiState.motionPaused;
}

/** Filter portfolio entries by case-insensitive substring match across key searchable metadata fields. */
export function filterPortfolioEntries(
  entries: PortfolioEntry[],
  query: string
): PortfolioEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...entries];
  }
  return entries.filter((entry) => {
    const fields = [
      entry.code,
      entry.title,
      entry.category,
      entry.organizationOrStack,
      entry.metricBadge,
      entry.shortSummary,
      ...entry.stackTags,
    ];
    return fields.some((value) => value.toLowerCase().includes(normalized));
  });
}

/** Search across all portfolio work and leadership entries. */
export function searchEntries(query: string): PortfolioEntry[] {
  return filterPortfolioEntries(ALL_ENTRIES, query);
}
