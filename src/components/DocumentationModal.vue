<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ALL_ENTRIES, type DocumentationMediaItem, type PortfolioEntry } from '../data/portfolio';
import {
  closeModal,
  openLightbox,
  openModal,
  prefersReducedMotion,
  releaseBackgroundInert,
  setModalClosing,
  switchModalEntry,
  syncBackgroundInert,
  uiState,
} from '../stores/portfolioUi';
import ArtifactVisual from './ArtifactVisual.vue';

const props = withDefaults(
  defineProps<{
    managed?: boolean;
  }>(),
  {
    managed: false,
  }
);

const cardRef = ref<HTMLElement | null>(null);
const overlayRef = ref<HTMLElement | null>(null);
const backdropRef = ref<HTMLElement | null>(null);
const scrollBodyRef = ref<HTMLElement | null>(null);
const closeBtnRef = ref<HTMLButtonElement | null>(null);
const scrollProgress = ref(0);

let sourceEl: HTMLElement | null = null;
let settledRect: DOMRect | null = null;
let currentCardAnim: Animation | null = null;
let currentBackdropAnim: Animation | null = null;
let currentBodyAnim: Animation | null = null;
let progressRafId: number | null = null;
let presentedId: string | null = null;
let wasClosingState = false;
let pendingSwitchViaKeyboard = false;

// Drag-to-dismiss state
let activePointerId: number | null = null;
let dragStartY = 0;
let dragStartTime = 0;
let currentDragDy = 0;
let isDragging = false;
let dragFromBody = false;
const isCardDragging = ref(false);

const activeIndex = computed(() =>
  uiState.modalId ? ALL_ENTRIES.findIndex((item) => item.id === uiState.modalId) : -1
);

const activeEntry = computed<PortfolioEntry | null>(() =>
  activeIndex.value >= 0 ? ALL_ENTRIES[activeIndex.value] : null
);

const isOpen = computed(() => activeEntry.value !== null);

const prevEntry = computed<PortfolioEntry | null>(() => {
  if (activeIndex.value < 0) return null;
  const idx = (activeIndex.value - 1 + ALL_ENTRIES.length) % ALL_ENTRIES.length;
  return ALL_ENTRIES[idx];
});

const nextEntry = computed<PortfolioEntry | null>(() => {
  if (activeIndex.value < 0) return null;
  const idx = (activeIndex.value + 1) % ALL_ENTRIES.length;
  return ALL_ENTRIES[idx];
});

const visibleMedia = computed<DocumentationMediaItem[]>(() =>
  activeEntry.value ? (uiState.resolvedMediaByEntryId[activeEntry.value.id] ?? []) : []
);

const imageMediaItems = computed<DocumentationMediaItem[]>(() =>
  visibleMedia.value.filter((item) => item.type === 'image')
);

const ALLOWED_HREF_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

function isSafeHref(href: string): boolean {
  if (typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_HREF_PROTOCOLS.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

const externalLinks = computed(() =>
  (activeEntry.value?.externalLinks ?? []).filter((link) => isSafeHref(link.href))
);

const loadedMediaIds = ref<Record<string, boolean>>({});
const pendingMediaIds = ref<Record<string, boolean>>({});

function registerMediaImgRef(id: string, el: unknown): void {
  if (!(el instanceof HTMLImageElement)) return;
  if (el.complete) {
    if (pendingMediaIds.value[id]) {
      pendingMediaIds.value[id] = false;
    }
    if (!loadedMediaIds.value[id]) {
      loadedMediaIds.value[id] = true;
    }
  } else if (!loadedMediaIds.value[id] && !pendingMediaIds.value[id]) {
    pendingMediaIds.value[id] = true;
  }
}

function onMediaImageLoad(id: string): void {
  pendingMediaIds.value[id] = false;
  loadedMediaIds.value[id] = true;
}

function openImageInLightbox(item: DocumentationMediaItem, event: MouseEvent): void {
  if (uiState.modalClosing || uiState.lightboxOpen || uiState.lightboxClosing) return;
  const images = imageMediaItems.value;
  if (images.length === 0) return;
  const index = images.findIndex((entry) => entry.id === item.id || entry.src === item.src);
  const trigger = (event.currentTarget as HTMLElement | null) ?? null;
  openLightbox(images, index >= 0 ? index : 0, trigger);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function cancelActiveAnimations(): void {
  if (currentCardAnim) {
    currentCardAnim.cancel();
    currentCardAnim = null;
  }
  if (currentBackdropAnim) {
    currentBackdropAnim.cancel();
    currentBackdropAnim = null;
  }
  if (currentBodyAnim) {
    currentBodyAnim.cancel();
    currentBodyAnim = null;
  }
}

function cancelProgressFrame(): void {
  if (progressRafId !== null && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(progressRafId);
  }
  progressRafId = null;
}

function updateScrollProgressNow(): void {
  const body = scrollBodyRef.value;
  if (!body) {
    scrollProgress.value = 0;
    return;
  }
  const maxScroll = body.scrollHeight - body.clientHeight;
  if (maxScroll <= 1) {
    scrollProgress.value = 0;
    return;
  }
  scrollProgress.value = clamp(body.scrollTop / maxScroll, 0, 1);
}

function onBodyScroll(): void {
  if (progressRafId !== null) return;
  progressRafId = requestAnimationFrame(() => {
    progressRafId = null;
    updateScrollProgressNow();
  });
}

function resetDragState(): void {
  activePointerId = null;
  dragStartY = 0;
  dragStartTime = 0;
  currentDragDy = 0;
  isDragging = false;
  dragFromBody = false;
  isCardDragging.value = false;
  if (cardRef.value) {
    cardRef.value.style.transform = '';
  }
  if (backdropRef.value) {
    backdropRef.value.style.opacity = '';
  }
}

function findBestTriggerForId(id: string): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(`[data-doc-id="${id}"]`));
  if (candidates.length === 0) return null;
  const vh = window.innerHeight;
  const visible = candidates.find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh;
  });
  return visible ?? candidates[0];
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

function getFocusableInsideCard(): HTMLElement[] {
  const card = cardRef.value;
  if (!card) return [];
  const selector = [
    'button:not([disabled])',
    'a[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  return Array.from(card.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0
  );
}

async function performOpen(id: string, trigger: HTMLElement | null): Promise<void> {
  if (typeof document === 'undefined') return;
  const entry = ALL_ENTRIES.find((item) => item.id === id);
  if (!entry) return;

  cancelActiveAnimations();
  cancelProgressFrame();
  resetDragState();
  scrollProgress.value = 0;
  sourceEl = trigger;

  const firstRect = isUsablePivotEl(trigger) ? trigger.getBoundingClientRect() : null;
  document.body.style.overflow = 'hidden';

  await nextTick();
  if (uiState.modalId !== id || uiState.modalClosing) return;

  const card = cardRef.value;
  const backdrop = backdropRef.value;
  if (!card || !backdrop) return;

  syncBackgroundInert([
    overlayRef.value,
    document.querySelector<HTMLElement>('[data-toast-host]'),
  ]);

  if (scrollBodyRef.value) {
    scrollBodyRef.value.scrollTop = 0;
  }
  updateScrollProgressNow();

  closeBtnRef.value?.focus({ preventScroll: true });

  const reduced = prefersReducedMotion();
  if (reduced) {
    currentBackdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 160,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    currentCardAnim = card.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 160,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    return;
  }

  const lastRect = card.getBoundingClientRect();
  settledRect = lastRect;

  if (firstRect) {
    const startTransform = computePivotTransform(firstRect, lastRect);
    currentBackdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 240,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    currentCardAnim = card.animate(
      [
        { transform: startTransform, opacity: 0.45 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
      ],
      {
        duration: 340,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      }
    );
  } else {
    currentBackdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 250,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
    currentCardAnim = card.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(0.96)', opacity: 0 },
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
      ],
      {
        duration: 250,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      }
    );
  }
}

function cleanupClosedModal(restoreFocus: boolean): void {
  const focusTarget = sourceEl;
  cancelActiveAnimations();
  cancelProgressFrame();
  resetDragState();
  scrollProgress.value = 0;
  settledRect = null;
  presentedId = null;
  wasClosingState = false;
  sourceEl = null;
  pendingMediaIds.value = {};
  loadedMediaIds.value = {};

  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }

  if (uiState.modalId !== null) {
    closeModal();
  }
  releaseBackgroundInert();

  if (
    restoreFocus &&
    typeof document !== 'undefined' &&
    focusTarget &&
    focusTarget !== document.body &&
    focusTarget !== document.documentElement &&
    focusTarget.isConnected
  ) {
    focusTarget.focus({ preventScroll: true });
  }
}

async function closeToPivot(): Promise<void> {
  if (!isOpen.value || uiState.modalClosing || uiState.lightboxOpen || uiState.lightboxClosing) {
    return;
  }
  setModalClosing(true);

  const card = cardRef.value;
  const backdrop = backdropRef.value;

  if (!card || !backdrop) {
    finishClose();
    return;
  }

  const computedCard = getComputedStyle(card);
  const startTransform =
    computedCard.transform && computedCard.transform !== 'none'
      ? computedCard.transform
      : 'translate3d(0, 0, 0) scale(1, 1)';
  const currentOpacity = Number.parseFloat(computedCard.opacity) || 1;
  const currentBackdropOpacity = Number.parseFloat(getComputedStyle(backdrop).opacity) || 1;
  const layoutRect = settledRect ?? card.getBoundingClientRect();

  cancelActiveAnimations();

  const reduced = prefersReducedMotion();
  const pivotTarget = !reduced && isUsablePivotEl(sourceEl) ? sourceEl : null;
  const targetRect = pivotTarget ? pivotTarget.getBoundingClientRect() : null;

  const endTransform = targetRect
    ? computePivotTransform(targetRect, layoutRect)
    : 'translate3d(0, 0, 0) scale(0.96, 0.96)';

  const duration = reduced ? 150 : targetRect ? 280 : 250;
  const easing = 'cubic-bezier(0.23, 1, 0.32, 1)';

  currentBackdropAnim = backdrop.animate([{ opacity: currentBackdropOpacity }, { opacity: 0 }], {
    duration: reduced ? 150 : 240,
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

  currentCardAnim = card.animate(keyframes, { duration, easing, fill: 'forwards' });

  try {
    await currentCardAnim.finished;
  } catch {
    return;
  }

  if (!uiState.modalClosing || uiState.modalId === null) return;
  finishClose();
}

function finishClose(): void {
  cleanupClosedModal(true);
}

async function performSwitch(id: string, viaKeyboard: boolean): Promise<void> {
  cancelProgressFrame();
  pendingMediaIds.value = {};
  const matchingTrigger = findBestTriggerForId(id);
  if (matchingTrigger) {
    sourceEl = matchingTrigger;
  }

  await nextTick();
  if (uiState.modalId !== id || uiState.modalClosing) return;

  const body = scrollBodyRef.value;
  if (!body) return;
  body.scrollTop = 0;
  updateScrollProgressNow();

  if (viaKeyboard) return;

  if (currentBodyAnim) {
    currentBodyAnim.cancel();
    currentBodyAnim = null;
  }

  const reduced = prefersReducedMotion();
  currentBodyAnim = body.animate(
    reduced
      ? [{ opacity: 0.6 }, { opacity: 1 }]
      : [
          { opacity: 0.45, transform: 'translate3d(0, 6px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
    {
      duration: reduced ? 120 : 180,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    }
  );
}

function switchEntry(entry: PortfolioEntry | null, viaKeyboard = false): void {
  if (!entry || uiState.modalClosing) return;
  pendingSwitchViaKeyboard = viaKeyboard;
  switchModalEntry(entry.id);
}

watch(
  [() => uiState.modalId, () => uiState.modalClosing, () => uiState.modalTriggerEl],
  ([newId, newClosing, newTrigger]) => {
    if (newId === null) {
      if (presentedId !== null) {
        cleanupClosedModal(true);
      } else {
        wasClosingState = false;
      }
      return;
    }

    if (newClosing) {
      wasClosingState = true;
      return;
    }

    if (presentedId === null || wasClosingState) {
      presentedId = newId;
      wasClosingState = false;
      pendingSwitchViaKeyboard = false;
      performOpen(newId, newTrigger);
      return;
    }

    if (newId !== presentedId) {
      presentedId = newId;
      const viaKeyboard = pendingSwitchViaKeyboard;
      pendingSwitchViaKeyboard = false;
      performSwitch(newId, viaKeyboard);
    }
  }
);

watch(
  () => uiState.lightboxOpen,
  async (open, prevOpen) => {
    if (prevOpen && !open && isOpen.value) {
      await nextTick();
      if (isOpen.value && !uiState.lightboxOpen) {
        syncBackgroundInert([
          overlayRef.value,
          typeof document !== 'undefined'
            ? document.querySelector<HTMLElement>('[data-toast-host]')
            : null,
        ]);
      }
    }
  }
);

function onCardPointerDown(event: PointerEvent, fromBody = false): void {
  if (!isOpen.value || uiState.modalClosing || prefersReducedMotion()) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;
  if (activePointerId !== null) return;

  const target = event.target as HTMLElement | null;
  if (target?.closest('button, a, input, textarea, select, video')) return;

  if (fromBody && scrollBodyRef.value && scrollBodyRef.value.scrollTop > 0) {
    return;
  }

  activePointerId = event.pointerId;
  dragStartY = event.clientY;
  dragStartTime = performance.now();
  currentDragDy = 0;
  isDragging = false;
  dragFromBody = fromBody;
}

function onCardPointerMove(event: PointerEvent): void {
  if (activePointerId !== event.pointerId || uiState.modalClosing) return;

  const card = cardRef.value;
  const backdrop = backdropRef.value;
  if (!card || !backdrop) return;

  const rawDy = event.clientY - dragStartY;

  if (!isDragging) {
    if (dragFromBody) {
      if (rawDy <= 6 || (scrollBodyRef.value && scrollBodyRef.value.scrollTop > 0)) {
        if (rawDy < -6) activePointerId = null;
        return;
      }
    } else if (Math.abs(rawDy) <= 6) {
      return;
    }

    isDragging = true;
    isCardDragging.value = true;
    cancelActiveAnimations();
    try {
      card.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic or detached pointer */
    }
  }

  const appliedDy = rawDy < 0 ? rawDy * 0.22 : rawDy;
  currentDragDy = appliedDy;
  card.style.transform = `translate3d(0, ${appliedDy}px, 0)`;

  const backdropAlpha = clamp(1 - Math.max(0, appliedDy) / 420, 0.25, 1);
  backdrop.style.opacity = String(backdropAlpha);
}

function onCardPointerUp(event: PointerEvent): void {
  if (activePointerId !== event.pointerId) return;

  const card = cardRef.value;
  const backdrop = backdropRef.value;
  const wasDragging = isDragging;
  const dy = currentDragDy;
  const elapsed = Math.max(1, performance.now() - dragStartTime);
  const velocity = dy / elapsed;

  if (card && card.hasPointerCapture(event.pointerId)) {
    try {
      card.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  }

  activePointerId = null;
  isDragging = false;
  dragFromBody = false;
  isCardDragging.value = false;

  if (!wasDragging || !card || !backdrop) return;

  if (dy >= 100 || (dy > 24 && velocity > 0.11)) {
    closeToPivot();
    return;
  }

  const startTransform = card.style.transform || 'translate3d(0, 0, 0)';
  const startBackdropOpacity = Number.parseFloat(backdrop.style.opacity) || 1;
  card.style.transform = '';
  backdrop.style.opacity = '';

  currentCardAnim = card.animate(
    [{ transform: startTransform }, { transform: 'translate3d(0, 0, 0)' }],
    {
      duration: 220,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    }
  );
  currentBackdropAnim = backdrop.animate([{ opacity: startBackdropOpacity }, { opacity: 1 }], {
    duration: 220,
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
  });
}

function onDocumentClick(event: MouseEvent): void {
  if (uiState.lightboxOpen || uiState.lightboxClosing) return;
  const target = event.target as HTMLElement | null;
  const trigger = target?.closest<HTMLElement>('[data-doc-id]');
  if (!trigger) return;

  const docId = trigger.getAttribute('data-doc-id');
  if (!docId) return;

  event.preventDefault();
  openModal(docId, trigger);
}

function onKeyDown(event: KeyboardEvent): void {
  if (!isOpen.value || uiState.paletteOpen || uiState.lightboxOpen || uiState.lightboxClosing) {
    return;
  }
  if (event.key === 'Tab') {
    const focusables = getFocusableInsideCard();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (event.shiftKey) {
      if (!active || active === first || !cardRef.value?.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !cardRef.value?.contains(active)) {
      event.preventDefault();
      first.focus();
    }
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    closeToPivot();
  } else if (event.key === 'ArrowLeft' && !uiState.modalClosing) {
    switchEntry(prevEntry.value, true);
  } else if (event.key === 'ArrowRight' && !uiState.modalClosing) {
    switchEntry(nextEntry.value, true);
  }
}

onMounted(() => {
  if (!props.managed) {
    document.addEventListener('click', onDocumentClick);
  }
  document.addEventListener('keydown', onKeyDown);

  if (uiState.modalId !== null && !uiState.modalClosing) {
    presentedId = uiState.modalId;
    performOpen(uiState.modalId, uiState.modalTriggerEl);
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onKeyDown);
  cleanupClosedModal(false);
});
</script>

<template>
  <Teleport v-if="isOpen && activeEntry" to="body">
    <div ref="overlayRef" class="doc-overlay" :inert="uiState.lightboxOpen ? true : undefined">
      <div
        ref="backdropRef"
        class="doc-backdrop"
        aria-hidden="true"
        @click="closeToPivot"
      />

      <div
        ref="cardRef"
        class="doc-card"
        :class="{ 'doc-card--dragging': isCardDragging }"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`doc-title-${activeEntry.id}`"
        @click.stop
        @pointermove="onCardPointerMove"
        @pointerup="onCardPointerUp"
        @pointercancel="onCardPointerUp"
      >
        <header
          class="doc-card__header"
          @pointerdown="(e) => onCardPointerDown(e, false)"
        >
          <div class="doc-card__meta">
            <span class="doc-card__code">
              <span class="doc-card__dot" aria-hidden="true" />
              {{ activeEntry.code }} // {{ activeEntry.category }}
            </span>
            <span class="doc-card__period">{{ activeEntry.period }} · {{ activeEntry.location }}</span>
          </div>

          <button
            ref="closeBtnRef"
            type="button"
            class="doc-card__close"
            aria-label="Close documentation card"
            @click="closeToPivot"
          >
            &gt; Close [esc]
          </button>

          <div
            class="doc-card__progress"
            :style="{ transform: `scaleX(${scrollProgress})` }"
            aria-hidden="true"
          />
        </header>

        <div
          ref="scrollBodyRef"
          class="doc-card__body"
          tabindex="0"
          role="region"
          :aria-label="`${activeEntry.title} documentation details`"
          @scroll.passive="onBodyScroll"
          @pointerdown="(e) => onCardPointerDown(e, true)"
        >
          <div class="doc-card__hero">
            <div class="doc-card__badge">{{ activeEntry.metricBadge }}</div>
            <h2 :id="`doc-title-${activeEntry.id}`" class="doc-card__title">
              {{ activeEntry.title }}
            </h2>
            <p class="doc-card__org">&gt; {{ activeEntry.organizationOrStack }}</p>
            <p class="doc-card__summary">{{ activeEntry.shortSummary }}</p>

            <ul class="doc-card__tags" aria-label="Technologies and focus areas">
              <li v-for="tag in activeEntry.stackTags" :key="tag" class="doc-card__tag">
                {{ tag }}
              </li>
            </ul>
          </div>

          <section class="doc-card__section">
            <h3 class="doc-card__section-title">&gt; Verified impact &amp; deliverables</h3>
            <ul class="doc-card__list">
              <li v-for="(item, idx) in activeEntry.highlights" :key="idx">
                <span class="doc-card__bullet" aria-hidden="true">▸</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </section>

          <section
            v-for="sec in activeEntry.documentationSections"
            :key="sec.heading"
            class="doc-card__section"
          >
            <h3 class="doc-card__section-title">&gt; {{ sec.heading }}</h3>
            <p class="doc-card__prose">{{ sec.body }}</p>
          </section>

          <section v-if="externalLinks.length > 0" class="doc-card__section doc-links-section">
            <h3 class="doc-card__section-title">&gt; Verified links</h3>
            <div class="doc-links-list">
              <a
                v-for="link in externalLinks"
                :key="link.href"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                class="doc-link-pill"
              >
                <span class="doc-link-pill__kind">{{ link.kind }}</span>
                <span>{{ link.label }}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>

          <section v-if="visibleMedia.length > 0" class="doc-card__section doc-media-section">
            <h3 class="doc-card__section-title">&gt; Live &amp; field media</h3>
            <div class="doc-media-grid">
              <figure
                v-for="item in visibleMedia"
                :key="item.id"
                class="doc-media-card"
              >
                <button
                  v-if="item.type === 'image'"
                  type="button"
                  class="doc-media-card__trigger"
                  :aria-label="`Open ${item.title} in full resolution viewer`"
                  @click="openImageInLightbox(item, $event)"
                >
                  <span
                    class="doc-media-frame"
                    :style="{ aspectRatio: `${item.width} / ${item.height}` }"
                  >
                    <img
                      :ref="(el) => registerMediaImgRef(item.id, el)"
                      :src="item.src"
                      :alt="item.alt"
                      :width="item.width"
                      :height="item.height"
                      loading="lazy"
                      decoding="async"
                      class="doc-media-card__img"
                      :class="{ 'doc-media-card__img--pending': Boolean(pendingMediaIds[item.id]) }"
                      @load="onMediaImageLoad(item.id)"
                      @error="onMediaImageLoad(item.id)"
                    />
                  </span>
                  <span class="doc-media-card__expand" aria-hidden="true">
                    Expand
                  </span>
                </button>

                <div
                  v-else
                  class="doc-media-frame doc-media-frame--video"
                  :style="{ aspectRatio: `${item.width} / ${item.height}` }"
                >
                  <video
                    class="doc-media-card__video"
                    :src="item.src"
                    :poster="item.posterSrc"
                    :width="item.width"
                    :height="item.height"
                    :aria-label="item.alt"
                    controls
                    muted
                    playsinline
                    preload="metadata"
                  />
                </div>

                <figcaption class="doc-media-card__caption">
                  <span class="doc-media-card__title">{{ item.title }}</span>
                  <span class="doc-media-card__desc">{{ item.caption }}</span>
                </figcaption>
              </figure>
            </div>
          </section>

          <section v-if="activeEntry.artifacts.length > 0" class="doc-card__section">
            <h3 class="doc-card__section-title">&gt; Documentation artifacts</h3>
            <div class="doc-card__artifacts">
              <figure
                v-for="artifact in activeEntry.artifacts"
                :key="artifact.label"
                class="doc-artifact"
              >
                <div class="doc-artifact__top">
                  <span class="doc-artifact__label">{{ artifact.label }}</span>
                  <span class="doc-artifact__status">{{ artifact.status }}</span>
                </div>
                <div class="doc-artifact__canvas">
                  <ArtifactVisual :diagram-key="artifact.diagramKey" />
                </div>
                <figcaption class="doc-artifact__caption">{{ artifact.caption }}</figcaption>
              </figure>
            </div>
          </section>
        </div>

        <footer class="doc-card__footer">
          <button type="button" class="doc-card__nav-btn" @click="switchEntry(prevEntry)">
            &lt; Prev: {{ prevEntry?.code }}
          </button>
          <span class="doc-card__counter">
            {{ activeIndex + 1 }} / {{ ALL_ENTRIES.length }}
          </span>
          <button type="button" class="doc-card__nav-btn" @click="switchEntry(nextEntry)">
            Next: {{ nextEntry?.code }} &gt;
          </button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.doc-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.doc-backdrop {
  position: fixed;
  inset: 0;
  background: var(--color-bg-overlay);
  backdrop-filter: blur(4px);
}

.doc-card {
  position: relative;
  z-index: 1;
  width: min(760px, 100%);
  max-height: min(84dvh, 780px);
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-stage);
  color: var(--color-text-primary);
  overflow: hidden;
  transform-origin: center center;
}

.doc-card__header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px;
  background-color: var(--color-bg-raised);
  border-bottom: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
  touch-action: none;
  cursor: grab;
}

.doc-card__progress {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 2px;
  background-color: var(--color-accent-display);
  transform-origin: left center;
  pointer-events: none;
}

:global([dir='rtl']) .doc-card__progress {
  transform-origin: right center;
}

.doc-card__progress:dir(rtl) {
  transform-origin: right center;
}

.doc-card--dragging .doc-card__header {
  cursor: grabbing;
}

.doc-card--dragging {
  user-select: none;
}

.doc-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.doc-card__code {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-variant-numeric: slashed-zero tabular-nums;
  color: var(--color-accent-text);
}

.doc-card__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--color-accent-display);
}

.doc-card__period {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-variant-numeric: slashed-zero tabular-nums;
  color: var(--color-text-muted);
}

.doc-card__close {
  background-color: var(--color-accent-solid);
  color: var(--color-text-on-accent);
  border: 0;
  border-radius: var(--radius-chip);
  padding: 10px 14px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 160ms var(--ease-out),
    transform 160ms var(--ease-out);
}

.doc-card__close:not(:disabled):active {
  transform: scale(0.97);
}

@media (hover: hover) and (pointer: fine) {
  .doc-card__close:hover {
    background-color: var(--color-accent-solid-hover);
  }
}

.doc-card__body {
  padding: 28px;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.doc-card__hero {
  border-bottom: 1px solid var(--color-border-subtle);
  padding-bottom: 22px;
}

.doc-card__badge {
  display: inline-block;
  padding: 5px 12px;
  border-radius: var(--radius-badge);
  background-color: var(--color-accent-subtle);
  border: 1px solid var(--color-accent-subtle-border);
  color: var(--color-accent-subtle-text);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-variant-numeric: slashed-zero tabular-nums;
  margin-bottom: 14px;
}

.doc-card__title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 3vw, 2rem);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-wrap: balance;
  color: var(--color-text-primary);
}

.doc-card__org {
  margin: 0 0 14px;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.45;
  letter-spacing: 0.04em;
  color: var(--color-accent-text);
}

.doc-card__summary {
  margin: 0 0 18px;
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.65;
  color: var(--color-text-secondary);
  max-width: 65ch;
  text-wrap: pretty;
}

.doc-card__tags {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.doc-card__tag {
  padding: 5px 10px;
  border-radius: var(--radius-badge);
  background-color: var(--color-bg-raised);
  border: 1px solid var(--color-border-subtle);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.35;
  letter-spacing: 0.04em;
  color: var(--color-text-primary);
}

.doc-card__section-title {
  margin: 0 0 12px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.doc-card__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.doc-card__list li {
  display: flex;
  gap: 10px;
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-text-primary);
  max-width: 65ch;
  text-wrap: pretty;
}

.doc-card__bullet {
  color: var(--color-accent-display);
  flex-shrink: 0;
}

.doc-card__prose {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-text-secondary);
  max-width: 65ch;
  text-wrap: pretty;
}

.doc-links-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.doc-link-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 8px 12px;
  background-color: var(--color-bg-raised);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-primary);
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 160ms var(--ease-out),
    color 160ms var(--ease-out),
    transform 160ms var(--ease-out);
}

.doc-link-pill__kind {
  color: var(--color-accent-text);
}

.doc-link-pill:not(:disabled):active {
  transform: scale(0.97);
}

@media (hover: hover) and (pointer: fine) {
  .doc-link-pill:hover {
    border-color: var(--color-accent-display);
    color: var(--color-accent-text);
  }
}

.doc-media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
  align-items: start;
}

.doc-media-card {
  margin: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-panel);
  background-color: var(--color-bg-canvas);
  overflow: hidden;
  transition: border-color 160ms var(--ease-out);
}

.doc-media-card__trigger {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-bottom: 1px solid var(--color-border-subtle);
  background-color: var(--color-bg-canvas);
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.doc-media-frame {
  display: block;
  width: 100%;
  background-color: var(--color-bg-canvas);
  overflow: hidden;
}

.doc-media-frame--video {
  border-bottom: 1px solid var(--color-border-subtle);
}

.doc-media-card__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 1;
  transform: scale(1);
  transition:
    opacity 220ms var(--ease-out),
    transform 220ms var(--ease-out);
}

.doc-media-card__img--pending {
  opacity: 0;
  transform: scale(0.985);
}

.doc-media-card__video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background-color: var(--color-bg-canvas);
}

.doc-media-card__expand {
  position: absolute;
  inset-block-end: 10px;
  inset-inline-end: 10px;
  padding: 5px 10px;
  border-radius: var(--radius-badge);
  background-color: var(--color-bg-raised);
  border: 1px solid var(--color-border-strong);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-primary);
  pointer-events: none;
  transition:
    border-color 160ms var(--ease-out),
    color 160ms var(--ease-out),
    opacity 160ms var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  .doc-media-card__expand {
    opacity: 0.88;
  }

  .doc-media-card:has(.doc-media-card__trigger:hover) {
    border-color: var(--color-accent-display);
  }

  .doc-media-card__trigger:hover .doc-media-card__expand,
  .doc-media-card__trigger:focus-visible .doc-media-card__expand {
    opacity: 1;
    border-color: var(--color-accent-display);
    color: var(--color-accent-text);
  }
}

.doc-media-card__caption {
  margin: 0;
  padding: 10px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background-color: var(--color-bg-surface);
  text-align: start;
}

.doc-media-card__title {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.35;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-primary);
}

.doc-media-card__desc {
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--color-text-muted);
  text-wrap: pretty;
}

.doc-card__artifacts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
}

.doc-artifact {
  margin: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-panel);
  background-color: var(--color-bg-canvas);
  overflow: hidden;
}

.doc-artifact__top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background-color: var(--color-bg-raised);
  border-bottom: 1px solid var(--color-border-subtle);
}

.doc-artifact__label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.35;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-primary);
}

.doc-artifact__status {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.35;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-accent-text);
  white-space: nowrap;
}

.doc-artifact__canvas {
  position: relative;
  padding: 12px;
  background-color: var(--color-bg-canvas);
}

.doc-artifact__caption {
  margin: 0;
  padding: 10px 12px 12px;
  flex: 1 1 auto;
  background-color: var(--color-bg-surface);
  border-top: 1px solid var(--color-border-subtle);
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  line-height: 1.55;
  color: var(--color-text-muted);
  text-align: start;
  text-wrap: pretty;
}

.doc-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 24px;
  background-color: var(--color-bg-raised);
  border-top: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
}

.doc-card__nav-btn {
  background: transparent;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  padding: 10px 12px;
  min-height: 40px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-primary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 160ms var(--ease-out),
    color 160ms var(--ease-out),
    transform 160ms var(--ease-out);
}

.doc-card__nav-btn:not(:disabled):active {
  transform: scale(0.97);
}

@media (hover: hover) and (pointer: fine) {
  .doc-card__nav-btn:hover {
    border-color: var(--color-accent-display);
    color: var(--color-accent-text);
  }
}

.doc-card__counter {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  letter-spacing: 0.12em;
  font-variant-numeric: tabular-nums slashed-zero;
  color: var(--color-text-muted);
}

@media (max-width: 640px) {
  .doc-overlay {
    padding: 12px;
  }

  .doc-card {
    max-height: 88dvh;
  }

  .doc-card__header,
  .doc-card__footer {
    padding: 12px 16px;
  }

  .doc-card__body {
    padding: 20px 16px;
  }

  .doc-card__nav-btn {
    padding: 8px 9px;
    font-size: 0.75rem;
    letter-spacing: 0.04em;
  }
}

@media (prefers-reduced-motion: reduce) {
  .doc-card__header {
    cursor: default;
  }

  .doc-card__close,
  .doc-card__nav-btn,
  .doc-link-pill {
    transition-property: background-color, border-color, color;
    transition-duration: 150ms;
  }

  .doc-card__close:not(:disabled):active,
  .doc-card__nav-btn:not(:disabled):active,
  .doc-link-pill:not(:disabled):active {
    transform: none;
  }

  .doc-media-card__img {
    transition: opacity 150ms ease;
    transform: none;
  }

  .doc-media-card__img--pending {
    opacity: 0;
    transform: none;
  }
}
</style>
