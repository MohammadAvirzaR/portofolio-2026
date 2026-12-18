<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { DocumentationMediaItem } from '../data/portfolio';
import {
  closeLightbox,
  prefersReducedMotion,
  setLightboxClosing,
  setLightboxIndex,
  syncBackgroundInert,
  uiState,
} from '../stores/portfolioUi';

const overlayRef = ref<HTMLElement | null>(null);
const backdropRef = ref<HTMLElement | null>(null);
const frameRef = ref<HTMLElement | null>(null);
const closeBtnRef = ref<HTMLButtonElement | null>(null);

let settledRect: DOMRect | null = null;
let currentFrameAnim: Animation | null = null;
let currentBackdropAnim: Animation | null = null;
let wasClosing = false;

const currentItem = computed<DocumentationMediaItem | null>(() => {
  const items = uiState.lightboxItems;
  if (!items || items.length === 0) return null;
  const idx = ((uiState.lightboxIndex % items.length) + items.length) % items.length;
  return items[idx] ?? null;
});

const hasMultiple = computed(() => uiState.lightboxItems.length > 1);

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function cancelActiveAnimations(): void {
  if (currentFrameAnim) {
    currentFrameAnim.cancel();
    currentFrameAnim = null;
  }
  if (currentBackdropAnim) {
    currentBackdropAnim.cancel();
    currentBackdropAnim = null;
  }
}

function isUsablePivotEl(el: HTMLElement | null): el is HTMLElement {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!el || !el.isConnected) return false;
  if (el === document.body || el === document.documentElement) return false;
  const rect = el.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.width < window.innerWidth * 0.95 &&
    rect.height < window.innerHeight * 0.95 &&
    rect.bottom > -200 &&
    rect.top < window.innerHeight + 200
  );
}

function computePivotTransform(pivotRect: DOMRect, targetRect: DOMRect): string {
  const dx = pivotRect.left + pivotRect.width / 2 - (targetRect.left + targetRect.width / 2);
  const dy = pivotRect.top + pivotRect.height / 2 - (targetRect.top + targetRect.height / 2);
  const sx = clamp(pivotRect.width / targetRect.width, 0.16, 1);
  const sy = clamp(pivotRect.height / targetRect.height, 0.16, 1);
  return `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
}

function getFocusableInsideFrame(): HTMLElement[] {
  const frame = frameRef.value;
  if (!frame) return [];
  const selector = [
    'button:not([disabled])',
    'a[href]',
    'video[controls]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  return Array.from(frame.querySelectorAll<HTMLElement>(selector)).filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function isRtlContext(): boolean {
  if (typeof document === 'undefined') return false;
  if (document.documentElement.dir === 'rtl') return true;
  const target = overlayRef.value ?? document.documentElement;
  return getComputedStyle(target).direction === 'rtl';
}

function goPrev(): void {
  if (!hasMultiple.value || uiState.lightboxClosing) return;
  setLightboxIndex(uiState.lightboxIndex - 1);
}

function goNext(): void {
  if (!hasMultiple.value || uiState.lightboxClosing) return;
  setLightboxIndex(uiState.lightboxIndex + 1);
}

function restoreUnderlyingInertAndOverflow(): void {
  if (typeof document === 'undefined') return;
  if (uiState.modalId === null && !uiState.modalClosing && !uiState.paletteOpen) {
    document.body.style.overflow = '';
    return;
  }
  if (uiState.modalId !== null) {
    syncBackgroundInert([
      document.querySelector<HTMLElement>('.doc-overlay'),
      document.querySelector<HTMLElement>('[data-toast-host]'),
    ]);
  }
}

async function handleOpen(): Promise<void> {
  if (typeof document === 'undefined') return;

  cancelActiveAnimations();
  settledRect = null;

  const firstRect = isUsablePivotEl(uiState.lightboxTriggerEl)
    ? uiState.lightboxTriggerEl.getBoundingClientRect()
    : null;
  document.body.style.overflow = 'hidden';

  await nextTick();
  if (!uiState.lightboxOpen || uiState.lightboxClosing) return;

  const frame = frameRef.value;
  const backdrop = backdropRef.value;
  if (!frame || !backdrop) return;

  syncBackgroundInert([
    overlayRef.value,
    document.querySelector<HTMLElement>('[data-toast-host]'),
  ]);

  closeBtnRef.value?.focus({ preventScroll: true });

  const reduced = prefersReducedMotion();
  if (reduced) {
    currentBackdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 150,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    currentFrameAnim = frame.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 150,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    return;
  }

  const lastRect = frame.getBoundingClientRect();
  settledRect = lastRect;

  if (firstRect && lastRect.width > 0 && lastRect.height > 0) {
    const startTransform = computePivotTransform(firstRect, lastRect);
    currentBackdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    currentFrameAnim = frame.animate(
      [
        { transform: startTransform, opacity: 0.45 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
      ],
      {
        duration: 280,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      }
    );
  } else {
    currentBackdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    currentFrameAnim = frame.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(0.96)', opacity: 0 },
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
      ],
      {
        duration: 220,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      }
    );
  }
}

async function finishClose(): Promise<void> {
  const trigger = uiState.lightboxTriggerEl;
  cancelActiveAnimations();
  settledRect = null;
  wasClosing = false;

  closeLightbox(false);

  await nextTick();
  if (!uiState.lightboxOpen) {
    restoreUnderlyingInertAndOverflow();
  }

  if (
    typeof document !== 'undefined' &&
    !uiState.lightboxOpen &&
    trigger &&
    trigger !== document.body &&
    trigger !== document.documentElement &&
    trigger.isConnected &&
    !trigger.closest('[inert]')
  ) {
    trigger.focus({ preventScroll: true });
  }
}

async function requestClose(): Promise<void> {
  if (!uiState.lightboxOpen || uiState.lightboxClosing) return;
  setLightboxClosing(true);

  const frame = frameRef.value;
  const backdrop = backdropRef.value;

  if (!frame || !backdrop) {
    await finishClose();
    return;
  }

  const computedFrame = getComputedStyle(frame);
  const startTransform =
    computedFrame.transform && computedFrame.transform !== 'none'
      ? computedFrame.transform
      : 'translate3d(0, 0, 0) scale(1, 1)';
  const currentOpacity = Number.parseFloat(computedFrame.opacity) || 1;
  const currentBackdropOpacity = Number.parseFloat(getComputedStyle(backdrop).opacity) || 1;
  const layoutRect = settledRect ?? frame.getBoundingClientRect();

  cancelActiveAnimations();

  const reduced = prefersReducedMotion();
  const pivotTarget = !reduced && isUsablePivotEl(uiState.lightboxTriggerEl)
    ? uiState.lightboxTriggerEl
    : null;
  const targetRect = pivotTarget ? pivotTarget.getBoundingClientRect() : null;

  const endTransform =
    targetRect && layoutRect.width > 0 && layoutRect.height > 0
      ? computePivotTransform(targetRect, layoutRect)
      : 'translate3d(0, 0, 0) scale(0.96, 0.96)';

  const duration = reduced ? 150 : 180;
  const easing = 'cubic-bezier(0.23, 1, 0.32, 1)';

  currentBackdropAnim = backdrop.animate([{ opacity: currentBackdropOpacity }, { opacity: 0 }], {
    duration: reduced ? 150 : 160,
    easing,
    fill: 'forwards',
  });

  const keyframes: Keyframe[] = reduced
    ? [{ opacity: currentOpacity }, { opacity: 0 }]
    : targetRect
      ? [
          { transform: startTransform, opacity: currentOpacity, offset: 0 },
          { transform: endTransform, opacity: 0.72, offset: 0.72 },
          { transform: endTransform, opacity: 0, offset: 1 },
        ]
      : [
          { transform: startTransform, opacity: currentOpacity },
          { transform: endTransform, opacity: 0 },
        ];

  currentFrameAnim = frame.animate(keyframes, { duration, easing, fill: 'forwards' });

  try {
    await currentFrameAnim.finished;
  } catch {
    return;
  }

  if (!uiState.lightboxClosing || !uiState.lightboxOpen) return;
  await finishClose();
}

function onKeyDown(event: KeyboardEvent): void {
  if (!uiState.lightboxOpen || event.isComposing) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    void requestClose();
    return;
  }

  if (event.key === 'Tab') {
    const focusables = getFocusableInsideFrame();
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (event.shiftKey) {
      if (!active || active === first || !frameRef.value?.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !frameRef.value?.contains(active)) {
      event.preventDefault();
      first.focus();
    }
    return;
  }

  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (!hasMultiple.value || uiState.lightboxClosing) return;
    const rtl = isRtlContext();
    if (event.key === 'ArrowLeft') {
      if (rtl) goNext();
      else goPrev();
    } else if (rtl) {
      goPrev();
    } else {
      goNext();
    }
  }
}

watch(
  [() => uiState.lightboxOpen, () => uiState.lightboxClosing],
  async ([open, closing], [prevOpen]) => {
    if (!open) {
      wasClosing = false;
      if (prevOpen) {
        cancelActiveAnimations();
        settledRect = null;
        await nextTick();
        if (!uiState.lightboxOpen) {
          restoreUnderlyingInertAndOverflow();
        }
      }
      return;
    }

    if (closing) {
      wasClosing = true;
      return;
    }

    if (!prevOpen || wasClosing) {
      wasClosing = false;
      void handleOpen();
    }
  }
);

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
  if (uiState.lightboxOpen && !uiState.lightboxClosing) {
    wasClosing = false;
    void handleOpen();
  } else if (uiState.lightboxOpen && uiState.lightboxClosing) {
    wasClosing = true;
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
  cancelActiveAnimations();
  settledRect = null;
  wasClosing = false;
  if (uiState.lightboxOpen) {
    closeLightbox(false);
    if (uiState.modalId === null && !uiState.modalClosing && !uiState.paletteOpen) {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    } else {
      void nextTick().then(() => {
        if (!uiState.lightboxOpen) {
          restoreUnderlyingInertAndOverflow();
        }
      });
    }
  }
});
</script>

<template>
  <Teleport v-if="uiState.lightboxOpen && currentItem" to="body">
    <div
      ref="overlayRef"
      class="lightbox-overlay"
      data-lightbox-overlay
      role="dialog"
      aria-modal="true"
      aria-label="Full resolution media viewer"
    >
      <div
        ref="backdropRef"
        class="lightbox-backdrop"
        aria-hidden="true"
        @click="requestClose"
      />

      <div
        ref="frameRef"
        class="lightbox-frame"
        @click.stop
      >
        <header class="lightbox-header">
          <div class="lightbox-header__meta">
            <span class="lightbox-header__dot" aria-hidden="true" />
            <h2 class="lightbox-header__title">{{ currentItem.title }}</h2>
            <span class="lightbox-header__counter">
              {{ uiState.lightboxIndex + 1 }} / {{ uiState.lightboxItems.length }}
            </span>
          </div>

          <button
            ref="closeBtnRef"
            type="button"
            class="lightbox-close"
            aria-label="Close full resolution media viewer"
            @click="requestClose"
          >
            &gt; Close [Esc]
          </button>
        </header>

        <div
          class="lightbox-stage"
          :class="{ 'lightbox-stage--single': !hasMultiple }"
        >
          <button
            v-if="hasMultiple"
            type="button"
            class="lightbox-nav lightbox-nav--prev"
            aria-label="Previous media item"
            @click="goPrev"
          >
            &lt; Prev
          </button>

          <div class="lightbox-stage__media">
            <img
              v-if="currentItem.type === 'image'"
              :key="currentItem.src"
              class="lightbox-stage__img"
              :src="currentItem.src"
              :alt="currentItem.alt"
              :width="currentItem.width"
              :height="currentItem.height"
            />
            <video
              v-else
              :key="currentItem.src"
              class="lightbox-stage__video"
              :src="currentItem.src"
              :poster="currentItem.posterSrc"
              :width="currentItem.width"
              :height="currentItem.height"
              :aria-label="currentItem.alt"
              controls
              muted
              playsinline
              preload="metadata"
            />
          </div>

          <button
            v-if="hasMultiple"
            type="button"
            class="lightbox-nav lightbox-nav--next"
            aria-label="Next media item"
            @click="goNext"
          >
            Next &gt;
          </button>
        </div>

        <footer class="lightbox-footer">
          <p class="lightbox-footer__caption">{{ currentItem.caption }}</p>
          <span class="lightbox-footer__dims">
            {{ currentItem.width }} × {{ currentItem.height }}
          </span>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.lightbox-overlay {
  position: fixed;
  inset: 0;
  z-index: 1400;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.lightbox-backdrop {
  position: fixed;
  inset: 0;
  background-color: var(--color-bg-overlay);
  backdrop-filter: blur(4px);
}

.lightbox-frame {
  position: relative;
  z-index: 1;
  width: min(94vw, 1180px);
  max-height: 92dvh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-stage);
  color: var(--color-text-primary);
  overflow: hidden;
  transform-origin: center center;
}

.lightbox-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 20px;
  background-color: var(--color-bg-raised);
  border-bottom: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
}

.lightbox-header__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.lightbox-header__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--color-accent-display);
  flex-shrink: 0;
}

.lightbox-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1rem;
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--color-text-primary);
  overflow-wrap: anywhere;
}

.lightbox-header__counter {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums slashed-zero;
  color: var(--color-accent-text);
  white-space: nowrap;
}

.lightbox-close,
.lightbox-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 14px;
  background-color: var(--color-bg-steel);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-chip);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-primary);
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out),
    color 160ms var(--ease-out),
    transform 160ms var(--ease-out);
}

.lightbox-nav {
  background-color: var(--color-bg-raised);
}

.lightbox-close:not(:disabled):active,
.lightbox-nav:not(:disabled):active {
  transform: scale(0.97);
}

@media (hover: hover) and (pointer: fine) {
  .lightbox-close:hover,
  .lightbox-nav:hover {
    border-color: var(--color-accent-display);
    background-color: var(--color-bg-raised);
    color: var(--color-accent-text);
  }
}

.lightbox-stage {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background-color: var(--color-bg-canvas);
}

.lightbox-stage--single {
  grid-template-columns: minmax(0, 1fr);
}

.lightbox-stage__media {
  min-width: 0;
  min-height: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox-stage__img,
.lightbox-stage__video {
  display: block;
  max-width: min(100%, 92vw, 1120px);
  width: auto;
  height: auto;
  max-height: min(76dvh, calc(92dvh - 168px));
  object-fit: contain;
  border-radius: var(--radius-control);
  background-color: var(--color-bg-canvas);
}

.lightbox-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 12px 20px;
  background-color: var(--color-bg-raised);
  border-top: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
}

.lightbox-footer__caption {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-text-secondary);
  max-width: 65ch;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.lightbox-footer__dims {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums slashed-zero;
  color: var(--color-text-muted);
  white-space: nowrap;
}

@media (max-width: 720px) {
  .lightbox-overlay {
    padding: 12px;
  }

  .lightbox-header,
  .lightbox-footer {
    padding: 12px 14px;
  }

  .lightbox-stage {
    padding: 12px;
  }

  .lightbox-stage:not(.lightbox-stage--single) {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 12px;
  }

  .lightbox-stage:not(.lightbox-stage--single) .lightbox-stage__media {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .lightbox-stage:not(.lightbox-stage--single) .lightbox-nav--prev {
    grid-column: 1;
    grid-row: 2;
    justify-self: start;
  }

  .lightbox-stage:not(.lightbox-stage--single) .lightbox-nav--next {
    grid-column: 2;
    grid-row: 2;
    justify-self: end;
  }

  .lightbox-stage__img,
  .lightbox-stage__video {
    max-height: min(64dvh, calc(92dvh - 220px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .lightbox-close,
  .lightbox-nav {
    transition-property: background-color, border-color, color;
    transition-duration: 150ms;
  }

  .lightbox-close:not(:disabled):active,
  .lightbox-nav:not(:disabled):active {
    transform: none;
  }
}
</style>
