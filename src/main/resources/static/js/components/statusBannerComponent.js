/**
 * Inline status banner component.
 * Renders inside the chat-pane grid row above the composer so it never overlays content.
 */
export function createStatusBannerComponent(container, { onDismiss }) {
  return {
    update({ notice }) {
      if (!notice || !notice.message) {
        container.replaceChildren();
        return;
      }

      const banner = document.createElement('div');
      banner.className = `status-banner status-banner--${notice.type || 'info'}`;

      const text = document.createElement('span');
      text.className = 'status-banner__text';
      text.textContent = notice.message;

      const dismissBtn = document.createElement('button');
      dismissBtn.type = 'button';
      dismissBtn.className = 'status-banner__dismiss';
      dismissBtn.textContent = 'Dismiss';
      dismissBtn.addEventListener('click', onDismiss);

      banner.append(text, dismissBtn);
      container.replaceChildren(banner);
    },
  };
}
