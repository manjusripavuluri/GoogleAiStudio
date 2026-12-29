import { STORAGE_KEY } from '../config.js';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildTitleFromPrompt(text) {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  return cleaned.length > 42 ? `${cleaned.slice(0, 42)}…` : cleaned;
}

function loadConversations() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        Array.isArray(item.messages)
    );
  } catch {
    return [];
  }
}

function saveConversations(conversations) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  } catch {
    // Ignore storage quota or privacy-mode failures cleanly.
  }
}

/**
 * Lightweight client-side conversation store with subscriber notifications.
 * Keeps chat history in localStorage since the backend has no database.
 */
export function createChatStore() {
  const state = {
    conversations: loadConversations(),
    activeConversationId: null,
    isSending: false,
    backendStatus: 'checking',
    notice: null,
  };

  if (state.conversations.length > 0) {
    state.activeConversationId = state.conversations[0].id;
  }

  const listeners = new Set();

  function notify() {
    for (const listener of listeners) {
      listener(getSnapshot());
    }
  }

  function persist() {
    saveConversations(state.conversations);
  }

  function getActiveConversation() {
    return state.conversations.find((c) => c.id === state.activeConversationId) || null;
  }

  function ensureActiveConversation(initialPrompt) {
    let active = getActiveConversation();
    if (!active) {
      active = {
        id: createId('conv'),
        title: buildTitleFromPrompt(initialPrompt || 'New chat'),
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      state.conversations.unshift(active);
      state.activeConversationId = active.id;
    }
    return active;
  }

  function getSnapshot() {
    return {
      conversations: state.conversations,
      activeConversation: getActiveConversation(),
      activeConversationId: state.activeConversationId,
      isSending: state.isSending,
      backendStatus: state.backendStatus,
      notice: state.notice,
    };
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      listener(getSnapshot());
      return () => listeners.delete(listener);
    },

    getSnapshot,

    startNewConversation() {
      state.activeConversationId = null;
      state.notice = null;
      notify();
    },

    selectConversation(conversationId) {
      const exists = state.conversations.some((c) => c.id === conversationId);
      if (!exists) return;
      state.activeConversationId = conversationId;
      state.notice = null;
      notify();
    },

    deleteConversation(conversationId) {
      state.conversations = state.conversations.filter((c) => c.id !== conversationId);
      if (state.activeConversationId === conversationId) {
        state.activeConversationId =
          state.conversations.length > 0 ? state.conversations[0].id : null;
      }
      persist();
      notify();
    },

    clearAllConversations() {
      state.conversations = [];
      state.activeConversationId = null;
      state.notice = null;
      persist();
      notify();
    },

    addMessage(role, content) {
      const conversation = ensureActiveConversation(role === 'user' ? content : 'New chat');
      const now = new Date().toISOString();

      if (conversation.messages.length === 0 && role === 'user') {
        conversation.title = buildTitleFromPrompt(content);
      }

      conversation.messages.push({
        id: createId('msg'),
        role,
        content,
        createdAt: now,
      });
      conversation.updatedAt = now;

      // Keep the most recently updated conversation at the top.
      state.conversations = [
        conversation,
        ...state.conversations.filter((c) => c.id !== conversation.id),
      ];

      persist();
      notify();
    },

    setSending(isSending) {
      state.isSending = isSending;
      notify();
    },

    setBackendStatus(status) {
      state.backendStatus = status;
      notify();
    },

    setNotice(type, message) {
      state.notice = message ? { type, message } : null;
      notify();
    },

    clearNotice() {
      state.notice = null;
      notify();
    },
  };
}
