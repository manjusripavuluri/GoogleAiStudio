import { QUICK_PROMPTS } from '../config.js';
import { formatAssistantMessage, formatTime } from '../utils/formatMessage.js';

/**
 * Message list component: welcome empty state, message cards, safe markdown rendering,
 * inline copy button (in header flow — never overlapping text), and typing indicator.
 */
export function createMessageListComponent(container, { onSelectPrompt }) {
  const inner = document.createElement('div');
  inner.className = 'chat-log__inner';
  container.replaceChildren(inner);

  function buildWelcomePanel(isSending) {
    const panel = document.createElement('section');
    panel.className = 'welcome-panel';
    panel.setAttribute('aria-label', 'Welcome');

    const icon = document.createElement('div');
    icon.className = 'welcome-panel__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '✦';

    const title = document.createElement('h2');
    title.className = 'welcome-panel__title';
    title.textContent = 'What are we cooking today?';

    const desc = document.createElement('p');
    desc.className = 'welcome-panel__desc';
    desc.textContent =
      'Ask for recipe ideas, ingredient substitutions, cooking techniques, meal plans, or any everyday question.';

    const grid = document.createElement('div');
    grid.className = 'welcome-grid';

    for (const starter of QUICK_PROMPTS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'welcome-card';
      card.disabled = isSending;

      const cardTitle = document.createElement('span');
      cardTitle.className = 'welcome-card__title';
      cardTitle.textContent = starter.title;

      const cardPrompt = document.createElement('span');
      cardPrompt.className = 'welcome-card__prompt';
      cardPrompt.textContent = starter.prompt;

      card.append(cardTitle, cardPrompt);
      card.addEventListener('click', () => onSelectPrompt(starter.prompt));
      grid.appendChild(card);
    }

    panel.append(icon, title, desc, grid);
    return panel;
  }

  function buildCopyButton(text) {
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'message__copy-btn';
    copyBtn.textContent = 'Copy';

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 1600);
      } catch {
        copyBtn.textContent = 'Copy failed';
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 1600);
      }
    });

    return copyBtn;
  }

  function buildMessageCard(message) {
    const article = document.createElement('article');
    article.className = `message message--${message.role}`;

    const header = document.createElement('header');
    header.className = 'message__header';

    const meta = document.createElement('div');
    meta.className = 'message__meta';

    const avatar = document.createElement('span');
    avatar.className = 'message__avatar';
    avatar.setAttribute('aria-hidden', 'true');

    const roleLabel = document.createElement('span');
    roleLabel.className = 'message__role';

    if (message.role === 'user') {
      avatar.textContent = 'Y';
      roleLabel.textContent = 'You';
    } else if (message.role === 'assistant') {
      avatar.textContent = 'AI';
      roleLabel.textContent = 'CookingSite AI';
    } else {
      avatar.textContent = '!';
      roleLabel.textContent = 'Request failed';
    }

    const time = document.createElement('time');
    time.className = 'message__time';
    time.dateTime = message.createdAt;
    time.textContent = formatTime(message.createdAt);

    meta.append(avatar, roleLabel, time);
    header.appendChild(meta);

    if (message.role === 'assistant') {
      header.appendChild(buildCopyButton(message.content));
    }

    const body = document.createElement('div');
    body.className = 'message__body';

    if (message.role === 'assistant') {
      body.appendChild(formatAssistantMessage(message.content));
    } else {
      body.classList.add('message__body--plain');
      body.textContent = message.content;
    }

    article.append(header, body);
    return article;
  }

  function buildTypingCard() {
    const article = document.createElement('article');
    article.className = 'message message--assistant';
    article.setAttribute('aria-label', 'Waiting for response');

    const header = document.createElement('header');
    header.className = 'message__header';

    const meta = document.createElement('div');
    meta.className = 'message__meta';

    const avatar = document.createElement('span');
    avatar.className = 'message__avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = 'AI';

    const roleLabel = document.createElement('span');
    roleLabel.className = 'message__role';
    roleLabel.textContent = 'CookingSite AI';

    meta.append(avatar, roleLabel);
    header.appendChild(meta);

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';

    const dots = document.createElement('span');
    dots.className = 'typing-dots';
    dots.setAttribute('aria-hidden', 'true');
    dots.append(
      document.createElement('span'),
      document.createElement('span'),
      document.createElement('span')
    );

    const label = document.createElement('span');
    label.textContent = 'Thinking…';

    indicator.append(dots, label);
    article.append(header, indicator);
    return article;
  }

  return {
    update({ activeConversation, isSending }) {
      const nodes = [];

      if (!activeConversation || activeConversation.messages.length === 0) {
        nodes.push(buildWelcomePanel(isSending));
      } else {
        for (const message of activeConversation.messages) {
          nodes.push(buildMessageCard(message));
        }
      }

      if (isSending) {
        nodes.push(buildTypingCard());
      }

      inner.replaceChildren(...nodes);

      // Keep the newest message or typing indicator visible inside the scroll container.
      window.requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
    },
  };
}
