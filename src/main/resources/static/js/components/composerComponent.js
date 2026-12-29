import { MAX_MESSAGE_LENGTH, WARNING_LENGTH_THRESHOLD } from '../config.js';

/**
 * Message composer component: auto-growing textarea, live 2000-char counter,
 * Enter-to-send (Shift+Enter for newline), and validation matching ChatRequest.java.
 */
export function createComposerComponent(container, { onSubmit }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'composer-wrapper';

  const form = document.createElement('form');
  form.className = 'composer-form';
  form.noValidate = true;

  const label = document.createElement('label');
  label.htmlFor = 'chat-input';
  label.className = 'sr-only';
  label.textContent = 'Message CookingSite AI';

  const textarea = document.createElement('textarea');
  textarea.id = 'chat-input';
  textarea.className = 'composer__textarea';
  textarea.rows = 1;
  textarea.placeholder = 'Ask for a recipe, ingredient swap, or cooking tip…';
  textarea.setAttribute('aria-describedby', 'chat-char-counter');

  const footer = document.createElement('div');
  footer.className = 'composer__footer';

  const meta = document.createElement('div');
  meta.className = 'composer__meta';

  const counter = document.createElement('span');
  counter.id = 'chat-char-counter';
  counter.className = 'composer__counter';
  counter.textContent = `0 / ${MAX_MESSAGE_LENGTH}`;

  const hint = document.createElement('span');
  hint.className = 'composer__hint';
  hint.textContent = 'Enter to send · Shift+Enter for new line';

  meta.append(counter, hint);

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.className = 'composer__send-btn';
  sendBtn.textContent = 'Send';

  footer.append(meta, sendBtn);
  form.append(label, textarea, footer);
  wrapper.appendChild(form);
  container.replaceChildren(wrapper);

  let currentlySending = false;

  function resizeTextarea() {
    textarea.style.height = 'auto';
    const nextHeight = Math.min(textarea.scrollHeight, 176);
    textarea.style.height = `${Math.max(nextHeight, 44)}px`;
  }

  function syncValidationState() {
    const length = textarea.value.length;
    const trimmedLength = textarea.value.trim().length;
    const isOverLimit = length > MAX_MESSAGE_LENGTH;

    counter.textContent = `${length} / ${MAX_MESSAGE_LENGTH}`;
    counter.classList.toggle('is-warning', length >= WARNING_LENGTH_THRESHOLD && !isOverLimit);
    counter.classList.toggle('is-error', isOverLimit);
    form.classList.toggle('is-invalid', isOverLimit);

    sendBtn.disabled = currentlySending || trimmedLength === 0 || isOverLimit;
  }

  function submitCurrentValue() {
    const text = textarea.value.trim();
    if (currentlySending || text.length === 0 || textarea.value.length > MAX_MESSAGE_LENGTH) {
      syncValidationState();
      return;
    }

    onSubmit(text);
  }

  textarea.addEventListener('input', () => {
    resizeTextarea();
    syncValidationState();
  });

  textarea.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitCurrentValue();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitCurrentValue();
  });

  syncValidationState();

  return {
    update({ isSending }) {
      currentlySending = isSending;
      textarea.disabled = isSending;
      sendBtn.textContent = isSending ? 'Sending…' : 'Send';
      syncValidationState();
    },

    clear() {
      textarea.value = '';
      resizeTextarea();
      syncValidationState();
    },

    setDraft(text) {
      textarea.value = text;
      resizeTextarea();
      syncValidationState();
      textarea.focus();
    },

    focus() {
      textarea.focus();
    },
  };
}
