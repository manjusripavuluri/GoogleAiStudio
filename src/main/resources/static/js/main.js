import { checkBackendHealth, sendChatMessage } from './api/chatApi.js';
import { createComposerComponent } from './components/composerComponent.js';
import { createHeaderComponent } from './components/headerComponent.js';
import { createMessageListComponent } from './components/messageListComponent.js';
import { createSidebarComponent } from './components/sidebarComponent.js';
import { createStatusBannerComponent } from './components/statusBannerComponent.js';
import { MOBILE_BREAKPOINT_PX } from './config.js';
import { createChatStore } from './state/chatStore.js';

/**
 * Application entry point.
 * Connects the store, API client, and modular UI components.
 */
function bootstrapApp() {
  const workspaceEl = document.getElementById('workspace');
  const headerEl = document.getElementById('app-header');
  const sidebarEl = document.getElementById('app-sidebar');
  const messageListEl = document.getElementById('message-list');
  const statusBannerEl = document.getElementById('status-banner');
  const composerEl = document.getElementById('chat-composer');

  const store = createChatStore();

  // Start collapsed on narrow viewports so the chat stays immediately visible.
  let isSidebarOpen = window.innerWidth >= MOBILE_BREAKPOINT_PX;

  function applySidebarState() {
    workspaceEl.classList.toggle('is-sidebar-collapsed', !isSidebarOpen);
  }

  applySidebarState();

  function renderAll(snapshot) {
    header.update({
      backendStatus: snapshot.backendStatus,
      isSending: snapshot.isSending,
      isSidebarOpen,
    });
    sidebar.update(snapshot);
    messageList.update(snapshot);
    statusBanner.update(snapshot);
    composer.update(snapshot);
  }

  async function handleSendPrompt(promptText) {
    const cleaned = promptText.trim();
    if (!cleaned || store.getSnapshot().isSending) {
      return;
    }

    store.clearNotice();
    store.addMessage('user', cleaned);
    store.setSending(true);
    composer.clear();

    try {
      const reply = await sendChatMessage(cleaned);
      store.addMessage('assistant', reply);
      store.setBackendStatus('online');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong while contacting the server.';
      store.addMessage('error', message);
      store.setNotice('error', message);
    } finally {
      store.setSending(false);
      composer.focus();
    }
  }

  function handleSelectStarter(promptText) {
    if (window.innerWidth < MOBILE_BREAKPOINT_PX) {
      isSidebarOpen = false;
      applySidebarState();
    }
    composer.setDraft(promptText);
    handleSendPrompt(promptText);
  }

  const header = createHeaderComponent(headerEl, {
    onToggleSidebar() {
      isSidebarOpen = !isSidebarOpen;
      applySidebarState();
      renderAll(store.getSnapshot());
    },
    onNewChat() {
      store.startNewConversation();
      composer.clear();
      composer.focus();
    },
  });

  const sidebar = createSidebarComponent(sidebarEl, {
    onSelectPrompt: handleSelectStarter,
    onSelectConversation(id) {
      store.selectConversation(id);
      if (window.innerWidth < MOBILE_BREAKPOINT_PX) {
        isSidebarOpen = false;
        applySidebarState();
        renderAll(store.getSnapshot());
      }
    },
    onDeleteConversation(id) {
      store.deleteConversation(id);
    },
    onClearHistory() {
      store.clearAllConversations();
    },
  });

  const messageList = createMessageListComponent(messageListEl, {
    onSelectPrompt: handleSelectStarter,
  });

  const statusBanner = createStatusBannerComponent(statusBannerEl, {
    onDismiss() {
      store.clearNotice();
    },
  });

  const composer = createComposerComponent(composerEl, {
    onSubmit: handleSendPrompt,
  });

  store.subscribe(renderAll);

  // Keep layout responsive when crossing desktop/mobile breakpoints.
  let wasDesktop = window.innerWidth >= MOBILE_BREAKPOINT_PX;
  window.addEventListener('resize', () => {
    const isDesktop = window.innerWidth >= MOBILE_BREAKPOINT_PX;
    if (isDesktop !== wasDesktop) {
      wasDesktop = isDesktop;
      isSidebarOpen = isDesktop;
      applySidebarState();
      renderAll(store.getSnapshot());
    }
  });

  // Check backend health once on startup.
  checkBackendHealth().then((status) => {
    store.setBackendStatus(status);
  });
}

bootstrapApp();
