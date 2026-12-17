<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue';
import {
  PROFILE,
  type DocumentationMediaItem,
  type HeroPortraitResolved,
} from '../data/portfolio';
import {
  closePalette,
  openLightbox,
  openModal,
  openPalette,
  setResolvedMedia,
  triggerCopyEmail,
  uiState,
} from '../stores/portfolioUi';
import CommandPalette from './CommandPalette.vue';
import DocumentationModal from './DocumentationModal.vue';
import MediaLightbox from './MediaLightbox.vue';
import ToastHost from './ToastHost.vue';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    availableMediaByEntry?: Record<string, DocumentationMediaItem[]>;
    heroPortrait?: HeroPortraitResolved | null;
  }>(),
  {
    availableMediaByEntry: () => ({}),
    heroPortrait: null,
  }
);

setResolvedMedia(props.availableMediaByEntry ?? {});

watch(
  () => props.availableMediaByEntry,
  (nextMap) => {
    setResolvedMedia(nextMap ?? {});
  },
  { deep: true }
);

function onDocumentClick(event: MouseEvent): void {
  const target = event.target as HTMLElement | null;
  if (!target) return;

  const docTrigger = target.closest<HTMLElement>('[data-doc-id]');
  if (docTrigger) {
    if (uiState.lightboxOpen || uiState.lightboxClosing) return;
    const docId = docTrigger.getAttribute('data-doc-id');
    if (docId) {
      event.preventDefault();
      openModal(docId, docTrigger);
    }
    return;
  }

  const heroTrigger = target.closest<HTMLElement>('[data-lightbox-hero]');
  if (heroTrigger) {
    if (!props.heroPortrait) return;
    if (
      uiState.paletteOpen ||
      uiState.modalId !== null ||
      uiState.modalClosing ||
      uiState.lightboxOpen ||
      uiState.lightboxClosing
    ) {
      return;
    }
    event.preventDefault();
    const portrait = props.heroPortrait;
    const heroItem: DocumentationMediaItem = {
      id: 'hero-portrait',
      type: 'image',
      src: portrait.src,
      alt: portrait.alt,
      title: PROFILE.name,
      caption: portrait.caption,
      width: portrait.width,
      height: portrait.height,
    };
    openLightbox([heroItem], 0, heroTrigger);
    return;
  }

  const copyTrigger = target.closest<HTMLElement>('[data-copy-email]');
  if (copyTrigger) {
    const emailAttr = copyTrigger.getAttribute('data-copy-email')?.trim();
    const email = emailAttr && emailAttr.length > 0 ? emailAttr : PROFILE.email;
    event.preventDefault();
    void triggerCopyEmail(email, copyTrigger);
    return;
  }

  const paletteTrigger = target.closest<HTMLElement>('[data-open-palette]');
  if (paletteTrigger) {
    event.preventDefault();
    if (uiState.paletteOpen) {
      closePalette(true);
      return;
    }
    if (
      uiState.modalId === null &&
      !uiState.modalClosing &&
      !uiState.lightboxOpen &&
      !uiState.lightboxClosing
    ) {
      openPalette(paletteTrigger);
    }
  }
}

function onDocumentKeyDown(event: KeyboardEvent): void {
  if (event.isComposing || event.altKey || event.shiftKey) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    if (uiState.paletteOpen) {
      event.preventDefault();
      closePalette(true);
      return;
    }
    if (
      uiState.modalId !== null ||
      uiState.modalClosing ||
      uiState.lightboxOpen ||
      uiState.lightboxClosing
    ) {
      return;
    }
    event.preventDefault();
    const activeTrigger =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    openPalette(activeTrigger);
  }
}

function onMotionToggle(event: Event): void {
  const detail = (event as CustomEvent<{ paused?: boolean }>).detail;
  if (typeof detail?.paused === 'boolean') {
    uiState.motionPaused = detail.paused;
    return;
  }
  if (typeof document !== 'undefined') {
    uiState.motionPaused =
      document.documentElement.getAttribute('data-motion-paused') === 'true';
  }
}

onMounted(() => {
  setResolvedMedia(props.availableMediaByEntry ?? {});
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-motion-paused');
    if (attr === 'true') {
      uiState.motionPaused = true;
    }
  }
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onDocumentKeyDown);
  window.addEventListener('avirza:motion-toggle', onMotionToggle);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onDocumentKeyDown);
  window.removeEventListener('avirza:motion-toggle', onMotionToggle);
});
</script>

<template>
  <DocumentationModal :managed="true" />
  <MediaLightbox />
  <CommandPalette />
  <ToastHost />
</template>
