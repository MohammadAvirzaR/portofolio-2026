<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { PROFILE } from '../data/portfolio';
import {
  closePalette,
  openModal,
  openPalette,
  triggerCopyEmail,
  uiState,
} from '../stores/portfolioUi';
import CommandPalette from './CommandPalette.vue';
import DocumentationModal from './DocumentationModal.vue';
import ToastHost from './ToastHost.vue';

defineOptions({
  inheritAttrs: false,
});

function onDocumentClick(event: MouseEvent): void {
  const target = event.target as HTMLElement | null;
  if (!target) return;

  const docTrigger = target.closest<HTMLElement>('[data-doc-id]');
  if (docTrigger) {
    const docId = docTrigger.getAttribute('data-doc-id');
    if (docId) {
      event.preventDefault();
      openModal(docId, docTrigger);
    }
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
    if (uiState.modalId === null && !uiState.modalClosing) {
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
    if (uiState.modalId !== null || uiState.modalClosing) {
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
  <CommandPalette />
  <ToastHost />
</template>
