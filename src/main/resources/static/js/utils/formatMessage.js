/**
 * Safely renders lightweight markdown (headings, lists, code blocks, bold, inline code)
 * using DOM APIs exclusively — no innerHTML injection or XSS risk.
 */

function appendInlineFormattedText(parent, text) {
  // Matches `inline code`, **bold**, or *italic* tokens in order.
  const tokenPattern = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      const code = document.createElement('code');
      code.className = 'message__inline-code';
      code.textContent = token.slice(1, -1);
      parent.appendChild(code);
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const strong = document.createElement('strong');
      strong.textContent = token.slice(2, -2);
      parent.appendChild(strong);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const em = document.createElement('em');
      em.textContent = token.slice(1, -1);
      parent.appendChild(em);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

function flushList(container, listType, items) {
  if (items.length === 0) return;

  const listEl = document.createElement(listType === 'ol' ? 'ol' : 'ul');
  listEl.className = 'message__list';

  for (const itemText of items) {
    const li = document.createElement('li');
    appendInlineFormattedText(li, itemText);
    listEl.appendChild(li);
  }

  container.appendChild(listEl);
  items.length = 0;
}

/**
 * Builds a DocumentFragment with formatted AI reply content.
 *
 * @param {string} rawText
 * @returns {DocumentFragment}
 */
export function formatAssistantMessage(rawText) {
  const fragment = document.createDocumentFragment();
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');

  let inCodeBlock = false;
  let codeBuffer = [];
  let activeListType = null;
  const listItems = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flushList(fragment, activeListType, listItems);
      activeListType = null;

      if (inCodeBlock) {
        const pre = document.createElement('pre');
        pre.className = 'message__code-block';
        const code = document.createElement('code');
        code.textContent = codeBuffer.join('\n');
        pre.appendChild(code);
        fragment.appendChild(pre);
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    if (trimmed === '') {
      flushList(fragment, activeListType, listItems);
      activeListType = null;
      continue;
    }

    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushList(fragment, activeListType, listItems);
      activeListType = null;

      const heading = document.createElement('h3');
      heading.className = 'message__heading';
      appendInlineFormattedText(heading, headingMatch[1]);
      fragment.appendChild(heading);
      continue;
    }

    if (/^([-*_]){3,}$/.test(trimmed)) {
      flushList(fragment, activeListType, listItems);
      activeListType = null;

      const rule = document.createElement('hr');
      rule.className = 'message__divider';
      fragment.appendChild(rule);
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushList(fragment, activeListType, listItems);
      activeListType = null;

      const blockquote = document.createElement('blockquote');
      blockquote.className = 'message__quote';
      appendInlineFormattedText(blockquote, quoteMatch[1]);
      fragment.appendChild(blockquote);
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (activeListType !== 'ul') {
        flushList(fragment, activeListType, listItems);
        activeListType = 'ul';
      }
      listItems.push(bulletMatch[1]);
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      if (activeListType !== 'ol') {
        flushList(fragment, activeListType, listItems);
        activeListType = 'ol';
      }
      listItems.push(orderedMatch[1]);
      continue;
    }

    flushList(fragment, activeListType, listItems);
    activeListType = null;

    const paragraph = document.createElement('p');
    appendInlineFormattedText(paragraph, line);
    fragment.appendChild(paragraph);
  }

  flushList(fragment, activeListType, listItems);

  if (inCodeBlock && codeBuffer.length > 0) {
    const pre = document.createElement('pre');
    pre.className = 'message__code-block';
    const code = document.createElement('code');
    code.textContent = codeBuffer.join('\n');
    pre.appendChild(code);
    fragment.appendChild(pre);
  }

  return fragment;
}

/**
 * Formats an ISO timestamp as a short readable time (e.g. "11:24 AM").
 *
 * @param {string} isoString
 * @returns {string}
 */
export function formatTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
