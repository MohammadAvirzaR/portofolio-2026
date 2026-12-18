<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { PROFILE, type PortfolioEntry } from '../data/portfolio';
import {
  closePalette,
  openModal,
  prefersReducedMotion,
  releaseBackgroundInert,
  searchEntries,
  syncBackgroundInert,
  toggleAmbientMotion,
  triggerCopyEmail,
  uiState,
} from '../stores/portfolioUi';

interface PaletteOptionItem {
  key: string;
  domId: string;
  group: 'entries' | 'actions';
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  execute: () => void;
}

interface QuickActionDef {
  id: string;
  code: string;
  badge: string;
  title: string;
  subtitle: string;
  keywords: string[];
  execute: () => void;
}

const overlayRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const listboxRef = ref<HTMLElement | null>(null);

const query = computed({
  get: () => uiState.paletteQuery,
  set: (value: string) => {
    uiState.paletteQuery = value;
  },
});
const activeIndex = ref(0);
const reducedMotionAtOpen = ref(false);
let lastPointerX = -1;
let lastPointerY = -1;

function handleClose(restoreFocus = true): void {
  closePalette(restoreFocus);
}

function clearSearch(): void {
  query.value = '';
  activeIndex.value = 0;
  inputRef.value?.focus({ preventScroll: true });
}

function selectEntry(entry: PortfolioEntry): void {
  const restoreTo = uiState.paletteTriggerEl;
  closePalette(false);
  openModal(entry.id, restoreTo);
}

function downloadCv(): void {
  if (typeof document !== 'undefined' && document.body) {
    const link = document.createElement('a');
    link.href = PROFILE.links.cvHref;
    link.download = PROFILE.links.cvFilename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
  closePalette(true);
}

function openExternal(url: string): void {
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  closePalette(true);
}

const quickActions = computed<QuickActionDef[]>(() => {
  const actions: QuickActionDef[] = [
    {
      id: 'copy-email',
      code: 'ACT_01',
      badge: 'Action',
      title: 'Copy email',
      subtitle: PROFILE.email,
      keywords: ['copy', 'email', 'mail', 'contact', 'gmail', PROFILE.email.toLowerCase()],
      execute: () => {
        void triggerCopyEmail(PROFILE.email);
        closePalette(true);
      },
    },
    {
      id: 'download-cv',
      code: 'ACT_02',
      badge: 'Action',
      title: 'Download CV (PDF)',
      subtitle: PROFILE.links.cvFilename,
      keywords: ['download', 'cv', 'resume', 'pdf', 'curriculum'],
      execute: downloadCv,
    },
    {
      id: 'open-github',
      code: 'ACT_03',
      badge: 'Action',
      title: 'Open GitHub',
      subtitle: 'github.com/MohammadAvirzaR',
      keywords: ['open', 'github', 'git', 'code', 'repo', 'mohammadavirzar'],
      execute: () => openExternal(PROFILE.links.github),
    },
    {
      id: 'open-linkedin',
      code: 'ACT_04',
      badge: 'Action',
      title: 'Open LinkedIn',
      subtitle: 'linkedin.com/in/radyatanza',
      keywords: ['open', 'linkedin', 'profile', 'network', 'radyatanza'],
      execute: () => openExternal(PROFILE.links.linkedin),
    },
  ];

  if (!reducedMotionAtOpen.value) {
    actions.push({
      id: 'toggle-motion',
      code: 'ACT_05',
      badge: 'Action',
      title: uiState.motionPaused
        ? 'Resume ambient card motion'
        : 'Pause ambient card motion',
      subtitle: uiState.motionPaused
        ? 'Ambient card float is paused'
        : 'Ambient card float is active',
      keywords: ['toggle', 'ambient', 'card', 'motion', 'pause', 'resume', 'animation'],
      execute: () => {
        toggleAmbientMotion();
        closePalette(true);
      },
    });
  }

  return actions;
});

const filteredEntryItems = computed<PaletteOptionItem[]>(() =>
  searchEntries(query.value).map((entry) => ({
    key: `entry-${entry.id}`,
    domId: `cmd-opt-entry-${entry.id}`,
    group: 'entries',
    code: entry.code,
    title: entry.title,
    subtitle: entry.organizationOrStack,
    badge: entry.category,
    execute: () => selectEntry(entry),
  }))
);

const filteredActionItems = computed<PaletteOptionItem[]>(() => {
  const q = query.value.trim().toLowerCase();
  const matched = q
    ? quickActions.value.filter(
        (action) =>
          action.title.toLowerCase().includes(q) ||
          action.subtitle.toLowerCase().includes(q) ||
          action.code.toLowerCase().includes(q) ||
          action.keywords.some((kw) => kw.includes(q))
      )
    : quickActions.value;

  return matched.map((action) => ({
    key: `action-${action.id}`,
    domId: `cmd-opt-action-${action.id}`,
    group: 'actions',
    code: action.code,
    title: action.title,
    subtitle: action.subtitle,
    badge: action.badge,
    execute: action.execute,
  }));
});

const filteredItems = computed<PaletteOptionItem[]>(() => [
  ...filteredEntryItems.value,
  ...filteredActionItems.value,
]);

const activeItemId = computed<string | undefined>(() => {
  const item = filteredItems.value[activeIndex.value];
  return item ? item.domId : undefined;
});

function scrollActiveOptionIntoView(): void {
  if (typeof document === 'undefined') return;
  const id = activeItemId.value;
  if (!id) return;
  nextTick(() => {
    const el = document.getElementById(id);
    el?.scrollIntoView?.({ block: 'nearest' });
  });
}

function setActiveIndex(idx: number, scroll = false): void {
  const total = filteredItems.value.length;
  if (total === 0) {
    activeIndex.value = 0;
    return;
  }
  activeIndex.value = ((idx % total) + total) % total;
  if (scroll) {
    scrollActiveOptionIntoView();
  }
}

function onOptionPointerMove(index: number, event: PointerEvent): void {
  if (event.pointerType === 'touch') return;
  if (event.clientX === lastPointerX && event.clientY === lastPointerY) return;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
  if (index >= 0 && index !== activeIndex.value) {
    activeIndex.value = index;
  }
}

function activateItem(item: PaletteOptionItem | undefined): void {
  if (!item) return;
  item.execute();
}

function getFocusableInsidePanel(): HTMLElement[] {
  const panel = panelRef.value;
  if (!panel) return [];
  const selector = [
    'input:not([disabled]):not([tabindex="-1"])',
    'button:not([disabled]):not([tabindex="-1"])',
    'a[href]:not([tabindex="-1"])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  return Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function onDocumentKeyDown(event: KeyboardEvent): void {
  if (!uiState.paletteOpen) return;
  if (event.isComposing) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    handleClose(true);
    return;
  }

  if (event.key === 'Tab') {
    const focusables = getFocusableInsidePanel();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!active || active === first || !panelRef.value?.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !panelRef.value?.contains(active)) {
      event.preventDefault();
      first.focus();
    }
    return;
  }

  const total = filteredItems.value.length;
  if (total === 0) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    setActiveIndex(activeIndex.value + 1, true);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    setActiveIndex(activeIndex.value - 1, true);
  } else if (event.key === 'Home') {
    event.preventDefault();
    setActiveIndex(0, true);
  } else if (event.key === 'End') {
    event.preventDefault();
    setActiveIndex(total - 1, true);
  } else if (event.key === 'Enter') {
    const active = document.activeElement as HTMLElement | null;
    if (active === inputRef.value || (active && listboxRef.value?.contains(active))) {
      event.preventDefault();
      activateItem(filteredItems.value[activeIndex.value]);
    }
  }
}

async function handlePaletteOpened(): Promise<void> {
  query.value = '';
  activeIndex.value = 0;
  lastPointerX = -1;
  lastPointerY = -1;
  reducedMotionAtOpen.value = prefersReducedMotion();

  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden';
  }

  await nextTick();
  if (!uiState.paletteOpen) return;

  syncBackgroundInert([
    overlayRef.value,
    typeof document !== 'undefined'
      ? document.querySelector<HTMLElement>('[data-toast-host]')
      : null,
  ]);
  inputRef.value?.focus({ preventScroll: true });
}

function handlePaletteClosed(): void {
  if (typeof document !== 'undefined' && uiState.modalId === null) {
    document.body.style.overflow = '';
  }
  releaseBackgroundInert();
}

watch(query, () => {
  activeIndex.value = 0;
});

watch(
  () => uiState.paletteOpen,
  (isOpen) => {
    if (isOpen) {
      void handlePaletteOpened();
    } else {
      handlePaletteClosed();
    }
  }
);

onMounted(() => {
  document.addEventListener('keydown', onDocumentKeyDown);
  if (uiState.paletteOpen) {
    void handlePaletteOpened();
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onDocumentKeyDown);
  if (uiState.paletteOpen) {
    closePalette(false);
  }
  if (typeof document !== 'undefined' && uiState.modalId === null) {
    document.body.style.overflow = '';
  }
  releaseBackgroundInert();
});
</script>

<template>
  <Teleport v-if="uiState.paletteOpen" to="body">
    <div
      ref="overlayRef"
      class="cmd-overlay"
      data-palette-overlay
    >
      <div
        class="cmd-backdrop"
        aria-hidden="true"
        @click="handleClose(true)"
      />

      <div
        ref="panelRef"
        class="cmd-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cmd-palette-title"
        @click.stop
      >
        <header class="cmd-panel__header">
          <div class="cmd-panel__heading">
            <span class="cmd-panel__dot" aria-hidden="true" />
            <h2 id="cmd-palette-title" class="cmd-panel__title">
              &gt; Quick Index
            </h2>
          </div>

          <button
            type="button"
            class="cmd-btn cmd-btn--close"
            @click="handleClose(true)"
          >
            Close [esc]
          </button>
        </header>

        <div class="cmd-search">
          <label for="cmd-search-input" class="cmd-search__label">
            <span class="sr-only">
              Search projects, leadership roles, and quick actions
            </span>
            <span class="cmd-search__prompt" aria-hidden="true">&gt;</span>
          </label>

          <input
            id="cmd-search-input"
            ref="inputRef"
            v-model="query"
            type="search"
            class="cmd-search__input"
            role="combobox"
            aria-autocomplete="list"
            :aria-controls="filteredItems.length > 0 ? 'cmd-results-listbox' : undefined"
            :aria-expanded="filteredItems.length > 0 ? 'true' : 'false'"
            :aria-activedescendant="activeItemId"
            placeholder="Search projects, roles, or actions..."
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
          >

          <button
            type="button"
            class="cmd-btn"
            :disabled="query.length === 0"
            @click="clearSearch"
          >
            Clear
          </button>
        </div>

        <div class="cmd-results">
          <div
            v-if="filteredItems.length > 0"
            id="cmd-results-listbox"
            ref="listboxRef"
            class="cmd-list"
            role="listbox"
            aria-label="Matching projects, leadership roles, and actions"
          >
            <div
              v-if="filteredEntryItems.length > 0"
              class="cmd-group"
              role="group"
              aria-label="Work and leadership entries"
            >
              <div class="cmd-group__label" aria-hidden="true">
                &gt; Work &amp; Leadership ({{ filteredEntryItems.length }})
              </div>
              <button
                v-for="(item, idx) in filteredEntryItems"
                :id="item.domId"
                :key="item.key"
                type="button"
                role="option"
                tabindex="-1"
                :aria-selected="idx === activeIndex ? 'true' : 'false'"
                class="cmd-option"
                :class="{ 'cmd-option--active': idx === activeIndex }"
                @click="activateItem(item)"
                @pointermove="(e) => onOptionPointerMove(idx, e)"
              >
                <span class="cmd-option__main">
                  <span class="cmd-option__code">{{ item.code }}</span>
                  <span class="cmd-option__text">
                    <span class="cmd-option__title">{{ item.title }}</span>
                    <span class="cmd-option__sub">{{ item.subtitle }}</span>
                  </span>
                </span>
                <span class="cmd-option__badge">{{ item.badge }}</span>
              </button>
            </div>

            <div
              v-if="filteredActionItems.length > 0"
              class="cmd-group"
              role="group"
              aria-label="Quick actions"
            >
              <div class="cmd-group__label" aria-hidden="true">
                &gt; Quick Actions ({{ filteredActionItems.length }})
              </div>
              <button
                v-for="(item, idx) in filteredActionItems"
                :id="item.domId"
                :key="item.key"
                type="button"
                role="option"
                tabindex="-1"
                :aria-selected="filteredEntryItems.length + idx === activeIndex ? 'true' : 'false'"
                class="cmd-option"
                :class="{ 'cmd-option--active': filteredEntryItems.length + idx === activeIndex }"
                @click="activateItem(item)"
                @pointermove="(e) => onOptionPointerMove(filteredEntryItems.length + idx, e)"
              >
                <span class="cmd-option__main">
                  <span class="cmd-option__code">{{ item.code }}</span>
                  <span class="cmd-option__text">
                    <span class="cmd-option__title">{{ item.title }}</span>
                    <span class="cmd-option__sub">{{ item.subtitle }}</span>
                  </span>
                </span>
                <span class="cmd-option__badge">{{ item.badge }}</span>
              </button>
            </div>
          </div>

          <div v-else class="cmd-empty">
            <p class="cmd-empty__text">
              No matching projects, roles, or actions.
            </p>
            <button
              type="button"
              class="cmd-btn"
              @click="clearSearch"
            >
              Reset search
            </button>
          </div>
        </div>

        <footer class="cmd-panel__footer">
          <span class="cmd-panel__shortcuts">
            ↑↓ Navigate · Enter Open · Esc Close
          </span>
          <span class="cmd-panel__count">
            {{ filteredItems.length }} items
          </span>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.cmd-overlay {
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(16px, 8vh, 84px) 16px 24px;
}

.cmd-backdrop {
  position: fixed;
  inset: 0;
  background-color: var(--color-bg-overlay);
}

.cmd-panel {
  position: relative;
  z-index: 1;
  width: min(680px, 100%);
  max-height: min(78dvh, 640px);
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-stage);
  color: var(--color-text-primary);
  overflow: hidden;
}

.cmd-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background-color: var(--color-bg-raised);
  border-bottom: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
}

.cmd-panel__heading {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.cmd-panel__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--color-accent-display);
  flex-shrink: 0;
}

.cmd-panel__title {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-text-primary);
}

.cmd-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: var(--color-bg-canvas);
  border-bottom: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
}

.cmd-search__label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cmd-search__prompt {
  font-family: var(--font-mono);
  font-size: 0.9375rem;
  line-height: 1;
  font-weight: 700;
  color: var(--color-accent-text);
}

.cmd-search__input {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 44px;
  padding: 8px 12px;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  color: var(--color-text-primary);
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.4;
}

.cmd-search__input::placeholder {
  color: var(--color-text-muted);
}

.cmd-search__input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

.cmd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 8px 12px;
  background-color: var(--color-bg-raised);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-control);
  color: var(--color-text-primary);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.cmd-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (hover: hover) and (pointer: fine) {
  .cmd-btn:not(:disabled):hover {
    border-color: var(--color-accent-display);
    color: var(--color-accent-text);
  }
}

.cmd-results {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 10px 12px 14px;
}

.cmd-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cmd-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cmd-group__label {
  padding: 6px 8px 4px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.cmd-option {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  background-color: transparent;
  border: 1px solid transparent;
  border-inline-start: 3px solid transparent;
  border-radius: var(--radius-control);
  color: var(--color-text-primary);
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.cmd-option--active {
  background-color: var(--color-bg-raised);
  border-color: var(--color-border-strong);
  border-inline-start-color: var(--color-accent-display);
}

.cmd-option__main {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
  flex: 1 1 auto;
}

.cmd-option__code {
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: 0.08em;
  font-variant-numeric: slashed-zero tabular-nums;
  color: var(--color-accent-text);
}

.cmd-option__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.cmd-option__title {
  font-family: var(--font-display);
  font-size: 0.9375rem;
  line-height: 1.3;
  font-weight: 700;
  color: var(--color-text-primary);
  overflow-wrap: anywhere;
}

.cmd-option__sub {
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
}

.cmd-option__badge {
  flex-shrink: 0;
  padding: 3px 8px;
  background-color: var(--color-bg-canvas);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-badge);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.3;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.cmd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 32px 16px;
  text-align: center;
}

.cmd-empty__text {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--color-text-secondary);
}

.cmd-panel__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  background-color: var(--color-bg-raised);
  border-top: 1px solid var(--color-border-subtle);
  flex-shrink: 0;
}

.cmd-panel__shortcuts,
.cmd-panel__count {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.4;
  letter-spacing: 0.06em;
  font-variant-numeric: slashed-zero tabular-nums;
  color: var(--color-text-muted);
}

@media (max-width: 640px) {
  .cmd-overlay {
    padding: 12px;
  }

  .cmd-panel {
    max-height: 86dvh;
  }

  .cmd-panel__header,
  .cmd-search,
  .cmd-panel__footer {
    padding-inline: 12px;
  }

  .cmd-option__badge {
    display: none;
  }

  .cmd-panel__shortcuts {
    display: none;
  }
}
</style>
