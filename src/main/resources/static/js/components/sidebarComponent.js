import { QUICK_PROMPTS } from '../config.js';

/**
 * Sidebar component: quick prompt starters and local conversation history.
 */
export function createSidebarComponent(
  container,
  { onSelectPrompt, onSelectConversation, onDeleteConversation, onClearHistory }
) {
  const scrollArea = document.createElement('div');
  scrollArea.className = 'sidebar__scroll';

  // Quick prompts section
  const promptSection = document.createElement('section');
  promptSection.className = 'sidebar__section';

  const promptHeading = document.createElement('h2');
  promptHeading.className = 'sidebar__heading';
  promptHeading.textContent = 'Quick prompts';

  const promptList = document.createElement('ul');
  promptList.className = 'prompt-list';

  const promptButtons = [];

  for (const item of QUICK_PROMPTS) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'prompt-chip';

    const title = document.createElement('span');
    title.className = 'prompt-chip__title';
    title.textContent = item.title;

    const hint = document.createElement('span');
    hint.className = 'prompt-chip__hint';
    hint.textContent = item.prompt;

    btn.append(title, hint);
    btn.addEventListener('click', () => onSelectPrompt(item.prompt));
    promptButtons.push(btn);

    li.appendChild(btn);
    promptList.appendChild(li);
  }

  promptSection.append(promptHeading, promptList);

  // Conversation history section
  const historySection = document.createElement('section');
  historySection.className = 'sidebar__section';

  const historyHeader = document.createElement('div');
  historyHeader.className = 'sidebar__section-header';

  const historyHeading = document.createElement('h2');
  historyHeading.className = 'sidebar__heading';
  historyHeading.textContent = 'History';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'sidebar__clear-btn';
  clearBtn.textContent = 'Clear';
  clearBtn.addEventListener('click', onClearHistory);

  historyHeader.append(historyHeading, clearBtn);

  const historyList = document.createElement('ul');
  historyList.className = 'history-list';

  historySection.append(historyHeader, historyList);
  scrollArea.append(promptSection, historySection);

  // Footer note
  const footer = document.createElement('div');
  footer.className = 'sidebar__footer';
  footer.textContent = 'Chats are saved locally in your browser and sent directly to POST /chat.';

  container.replaceChildren(scrollArea, footer);

  return {
    update({ conversations, activeConversationId, isSending }) {
      for (const btn of promptButtons) {
        btn.disabled = isSending;
      }

      clearBtn.hidden = conversations.length === 0;
      clearBtn.disabled = isSending;

      const items = [];

      if (conversations.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'history-empty';
        empty.textContent = 'No saved conversations yet. Start by asking a question.';
        items.push(empty);
      } else {
        for (const conversation of conversations) {
          const li = document.createElement('li');
          li.className = 'history-item';
          if (conversation.id === activeConversationId) {
            li.classList.add('is-active');
          }

          const selectBtn = document.createElement('button');
          selectBtn.type = 'button';
          selectBtn.className = 'history-item__select';
          selectBtn.disabled = isSending;

          const title = document.createElement('span');
          title.className = 'history-item__title';
          title.textContent = conversation.title;

          const count = conversation.messages.length;
          const meta = document.createElement('span');
          meta.className = 'history-item__meta';
          meta.textContent = `${count} ${count === 1 ? 'message' : 'messages'}`;

          selectBtn.append(title, meta);
          selectBtn.addEventListener('click', () => onSelectConversation(conversation.id));

          const deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'history-item__delete';
          deleteBtn.setAttribute('aria-label', `Delete conversation ${conversation.title}`);
          deleteBtn.title = 'Delete conversation';
          deleteBtn.textContent = '×';
          deleteBtn.disabled = isSending;
          deleteBtn.addEventListener('click', () => onDeleteConversation(conversation.id));

          li.append(selectBtn, deleteBtn);
          items.push(li);
        }
      }

      historyList.replaceChildren(...items);
    },
  };
}
