<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { dismissToast, uiState } from '../stores/portfolioUi';

const TOAST_DURATION_MS = 4000;
const LEAVE_DURATION_MS = 180;
const REDUCED_LEAVE_DURATION_MS = 150;
const DRAG_START_PX = 4;
const SWIPE_DISMISS_PX = 36;
const SWIPE_VELOCITY_THRESHOLD = 0.11;
const UPWARD_DAMPING = 0.22;

interface ToastTimerState {
  remainingMs: number;
  startedAt: number | null;
  timeoutId: ReturnType<typeof setTimeout> | null;
  hovered: boolean;
  focused: boolean;
  dragging: boolean;
}

const cardElements = new Map<number, HTMLElement>();
const timers = new Map<number, ToastTimerState>();
const leaveTimers = new Map<number, ReturnType<typeof setTimeout>>();
const leavingIds = reactive(new Set<number>());
const draggingToastId = ref<number | null>(null);

let activePointerId: number | null = null;
let dragToastId: number | null = null;
let dragStartY = 0;
let dragStartTime = 0;
let currentDragDy = 0;
let isDragging = false;
let isMounted = false;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.visibilityState === 'hidden';
}

function setCardRef(id: number, el: unknown): void {
  if (el instanceof HTMLElement) {
    cardElements.set(id, el);
  } else {
    cardElements.delete(id);
  }
}

function pauseToastTimer(id: number): void {
  const state = timers.get(id);
  if (!state) return;
  if (state.timeoutId !== null) {
    clearTimeout(state.timeoutId);
    state.timeoutId = null;
  }
  if (state.startedAt !== null) {
    const elapsed = performance.now() - state.startedAt;
    state.remainingMs = Math.max(0, state.remainingMs - elapsed);
    state.startedAt = null;
  }
}

function syncToastTimer(id: number): void {
  if (!isMounted || typeof window === 'undefined') return;
  const state = timers.get(id);
  if (!state) return;

  const shouldPause =
    leavingIds.has(id) ||
    state.hovered ||
    state.focused ||
    state.dragging ||
    isDocumentHidden();

  if (shouldPause) {
    pauseToastTimer(id);
    return;
  }

  if (state.timeoutId !== null) return;
  if (state.remainingMs <= 0) {
    beginDismiss(id);
    return;
  }

  state.startedAt = performance.now();
  state.timeoutId = setTimeout(() => {
    state.timeoutId = null;
    state.startedAt = null;
    state.remainingMs = 0;
    beginDismiss(id);
  }, state.remainingMs);
}

function ensureToastTimer(id: number): void {
  if (timers.has(id)) return;
  timers.set(id, {
    remainingMs: TOAST_DURATION_MS,
    startedAt: null,
    timeoutId: null,
    hovered: false,
    focused: false,
    dragging: false,
  });
  syncToastTimer(id);
}

function cleanupToastState(id: number): void {
  const timer = timers.get(id);
  if (timer?.timeoutId !== null && timer?.timeoutId !== undefined) {
    clearTimeout(timer.timeoutId);
  }
  timers.delete(id);

  const leaveTimer = leaveTimers.get(id);
  if (leaveTimer !== undefined) {
    clearTimeout(leaveTimer);
    leaveTimers.delete(id);
  }
  leavingIds.delete(id);
  cardElements.delete(id);

  if (dragToastId === id) {
    activePointerId = null;
    dragToastId = null;
    isDragging = false;
    draggingToastId.value = null;
    currentDragDy = 0;
  }
}

function beginDismiss(id: number): void {
  if (leavingIds.has(id)) return;
  leavingIds.add(id);
  pauseToastTimer(id);

  if (typeof window === 'undefined') {
    cleanupToastState(id);
    dismissToast(id);
    return;
  }

  const leaveDuration = prefersReducedMotion()
    ? REDUCED_LEAVE_DURATION_MS
    : LEAVE_DURATION_MS;

  const timer = setTimeout(() => {
    leaveTimers.delete(id);
    cleanupToastState(id);
    dismissToast(id);
  }, leaveDuration);
  leaveTimers.set(id, timer);
}

function onToastMouseEnter(id: number): void {
  const state = timers.get(id);
  if (!state) return;
  state.hovered = true;
  syncToastTimer(id);
}

function onToastMouseLeave(id: number): void {
  const state = timers.get(id);
  if (!state) return;
  state.hovered = false;
  syncToastTimer(id);
}

function onToastFocusIn(id: number): void {
  const state = timers.get(id);
  if (!state) return;
  state.focused = true;
  syncToastTimer(id);
}

function onToastFocusOut(event: FocusEvent, id: number): void {
  const cardEl = cardElements.get(id);
  const nextFocused = event.relatedTarget as Node | null;
  if (cardEl && nextFocused && cardEl.contains(nextFocused)) {
    return;
  }
  const state = timers.get(id);
  if (!state) return;
  state.focused = false;
  syncToastTimer(id);
}

function onCardPointerDown(event: PointerEvent, id: number): void {
  if (leavingIds.has(id)) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;
  if (activePointerId !== null) return;

  const target = event.target as HTMLElement | null;
  if (target?.closest('button, a')) return;

  activePointerId = event.pointerId;
  dragToastId = id;
  dragStartY = event.clientY;
  dragStartTime = performance.now();
  currentDragDy = 0;
  isDragging = false;

  const state = timers.get(id);
  if (state) {
    state.dragging = true;
    syncToastTimer(id);
  }
}

function onCardPointerMove(event: PointerEvent, id: number): void {
  if (activePointerId !== event.pointerId || dragToastId !== id || leavingIds.has(id)) {
    return;
  }

  const cardEl = cardElements.get(id);
  if (!cardEl) return;

  const rawDy = event.clientY - dragStartY;
  if (!isDragging) {
    if (Math.abs(rawDy) <= DRAG_START_PX) return;
    isDragging = true;
    draggingToastId.value = id;
    try {
      cardEl.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic or detached pointer */
    }
  }

  const appliedDy = rawDy < 0 ? rawDy * UPWARD_DAMPING : rawDy;
  currentDragDy = appliedDy;
  cardEl.style.transform = `translateY(${appliedDy}px)`;
}

function onCardPointerUp(event: PointerEvent, id: number): void {
  if (activePointerId !== event.pointerId || dragToastId !== id) return;

  const cardEl = cardElements.get(id);
  const wasDragging = isDragging;
  const dy = currentDragDy;
  const elapsed = Math.max(1, performance.now() - dragStartTime);
  const velocity = dy / elapsed;

  if (cardEl && cardEl.hasPointerCapture(event.pointerId)) {
    try {
      cardEl.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  }

  activePointerId = null;
  dragToastId = null;
  isDragging = false;
  draggingToastId.value = null;
  currentDragDy = 0;

  const state = timers.get(id);
  if (state) {
    state.dragging = false;
  }

  if (wasDragging && (dy >= SWIPE_DISMISS_PX || (dy > 12 && velocity > SWIPE_VELOCITY_THRESHOLD))) {
    if (!cardEl || prefersReducedMotion()) {
      if (cardEl) cardEl.style.transform = '';
      beginDismiss(id);
      return;
    }
    requestAnimationFrame(() => {
      if (cardEl.isConnected) {
        cardEl.style.transform = '';
      }
      beginDismiss(id);
    });
    return;
  }

  if (wasDragging && cardEl) {
    requestAnimationFrame(() => {
      if (cardEl.isConnected) {
        cardEl.style.transform = '';
      }
    });
  }

  syncToastTimer(id);
}

function onVisibilityChange(): void {
  for (const id of timers.keys()) {
    syncToastTimer(id);
  }
}

watch(
  () => uiState.toasts.map((item) => item.id),
  (ids) => {
    const activeSet = new Set(ids);
    for (const trackedId of Array.from(timers.keys())) {
      if (!activeSet.has(trackedId)) {
        cleanupToastState(trackedId);
      }
    }
    for (const id of ids) {
      ensureToastTimer(id);
    }
  },
  { flush: 'post' }
);

onMounted(() => {
  isMounted = true;
  document.addEventListener('visibilitychange', onVisibilityChange);
  for (const item of uiState.toasts) {
    ensureToastTimer(item.id);
  }
});

onBeforeUnmount(() => {
  isMounted = false;
  document.removeEventListener('visibilitychange', onVisibilityChange);
  for (const id of Array.from(timers.keys())) {
    cleanupToastState(id);
  }
});
</script>

<template>
  <div
    class="toast-host"
    data-toast-host
    role="status"
    aria-live="polite"
    aria-atomic="true"
  >
    <div
      v-for="toast in uiState.toasts"
      :key="toast.id"
      :ref="(el) => setCardRef(toast.id, el)"
      class="toast-card"
      :class="{
        'toast-card--dragging': draggingToastId === toast.id,
        'toast-card--leaving': leavingIds.has(toast.id),
      }"
      @mouseenter="onToastMouseEnter(toast.id)"
      @mouseleave="onToastMouseLeave(toast.id)"
      @focusin="onToastFocusIn(toast.id)"
      @focusout="(e) => onToastFocusOut(e, toast.id)"
      @pointerdown="(e) => onCardPointerDown(e, toast.id)"
      @pointermove="(e) => onCardPointerMove(e, toast.id)"
      @pointerup="(e) => onCardPointerUp(e, toast.id)"
      @pointercancel="(e) => onCardPointerUp(e, toast.id)"
    >
      <div class="toast-card__content">
        <span class="toast-card__message">{{ toast.message }}</span>
        <a
          v-if="toast.actionHref"
          :href="toast.actionHref"
          class="toast-card__action"
        >
          {{ toast.actionLabel || 'Open mail app' }}
        </a>
      </div>

      <button
        type="button"
        class="toast-card__close"
        aria-label="Dismiss notification"
        @click="beginDismiss(toast.id)"
      >
        ×
      </button>
    </div>
  </div>
</template>

<style scoped>
.toast-host {
  position: fixed;
  bottom: 20px;
  inset-inline-end: 20px;
  z-index: 1400;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  width: min(400px, calc(100vw - 40px));
  pointer-events: none;
}

.toast-card {
  pointer-events: auto;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  background-color: var(--color-bg-raised);
  border: 1px solid var(--color-border-strong);
  border-inline-start: 3px solid var(--color-accent-display);
  border-radius: var(--radius-chip);
  color: var(--color-text-primary);
  touch-action: pan-x;
  cursor: grab;
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity 400ms ease,
    transform 400ms ease;
}

.toast-card--dragging {
  transition: none;
  cursor: grabbing;
  user-select: none;
}

.toast-card--leaving {
  opacity: 0;
  transform: translateY(100%);
  pointer-events: none;
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.toast-card__content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  flex: 1 1 auto;
  min-width: 0;
}

.toast-card__message {
  font-family: var(--font-sans);
  font-size: 0.875rem;
  line-height: 1.45;
  color: var(--color-text-primary);
  overflow-wrap: anywhere;
}

.toast-card__action {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 6px 10px;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  color: var(--color-accent-text);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 160ms var(--ease-out),
    color 160ms var(--ease-out);
}

.toast-card__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  min-width: 36px;
  flex-shrink: 0;
  padding: 0;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  color: var(--color-text-primary);
  font-family: var(--font-mono);
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out),
    color 160ms var(--ease-out);
}

.toast-card__close:focus-visible,
.toast-card__action:focus-visible {
  border-color: var(--color-border-strong);
}

@media (hover: hover) and (pointer: fine) {
  .toast-card__action:hover {
    border-color: var(--color-accent-display);
    color: var(--color-text-primary);
  }

  .toast-card__close:hover {
    border-color: var(--color-border-strong);
    background-color: var(--color-bg-steel);
    color: var(--color-text-primary);
  }
}

@starting-style {
  .toast-card {
    opacity: 0;
    transform: translateY(100%);
  }
}

@media (max-width: 640px) {
  .toast-host {
    bottom: 16px;
    inset-inline: 16px;
    width: auto;
    align-items: stretch;
  }
}

@media (prefers-reduced-motion: reduce) {
  .toast-card {
    cursor: default;
    transform: none !important;
    transition: opacity 180ms ease;
  }

  .toast-card--leaving {
    transform: none !important;
    transition: opacity 150ms ease;
  }

  .toast-card__action,
  .toast-card__close {
    transition-duration: 150ms;
  }
}
</style>
