/**
 * Header component: sidebar toggle button, brand mark, live server status pill, and New Chat button.
 */
function createChefHatIcon() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute(
    'd',
    'M6 16h12v3a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-3Zm6-12c2.1 0 3.9 1.25 4.65 3.05H17a3 3 0 0 1 0 6H7a3 3 0 0 1 0-6h.35C8.1 5.25 9.9 4 12 4Z'
  );
  path.setAttribute('fill', 'currentColor');
  svg.appendChild(path);

  return svg;
}

export function createHeaderComponent(container, { onToggleSidebar, onNewChat }) {
  const left = document.createElement('div');
  left.className = 'header__left';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'header__toggle-btn';
  toggleBtn.setAttribute('aria-controls', 'app-sidebar');
  toggleBtn.setAttribute('aria-expanded', 'true');
  toggleBtn.textContent = 'Panel';
  toggleBtn.addEventListener('click', onToggleSidebar);

  const brand = document.createElement('div');
  brand.className = 'header__brand';

  const logo = document.createElement('div');
  logo.className = 'header__logo';
  logo.appendChild(createChefHatIcon());

  const titles = document.createElement('div');
  titles.className = 'header__titles';

  const title = document.createElement('h1');
  title.className = 'header__title';
  title.textContent = 'CookingSite AI';

  const subtitle = document.createElement('p');
  subtitle.className = 'header__subtitle';
  subtitle.textContent = 'Recipes, swaps & kitchen help';

  titles.append(title, subtitle);
  brand.append(logo, titles);
  left.append(toggleBtn, brand);

  const right = document.createElement('div');
  right.className = 'header__right';

  const statusPill = document.createElement('span');
  statusPill.className = 'status-pill';
  statusPill.setAttribute('role', 'status');

  const statusDot = document.createElement('span');
  statusDot.className = 'status-pill__dot';
  statusDot.setAttribute('aria-hidden', 'true');

  const statusLabel = document.createElement('span');
  statusLabel.textContent = 'Checking…';

  statusPill.append(statusDot, statusLabel);

  const newChatBtn = document.createElement('button');
  newChatBtn.type = 'button';
  newChatBtn.className = 'header__new-btn';
  newChatBtn.textContent = '+ New Chat';
  newChatBtn.addEventListener('click', onNewChat);

  right.append(statusPill, newChatBtn);
  container.replaceChildren(left, right);

  return {
    update({ backendStatus, isSending, isSidebarOpen }) {
      toggleBtn.setAttribute('aria-expanded', String(isSidebarOpen));
      toggleBtn.textContent = isSidebarOpen ? 'Hide panel' : 'Show panel';

      newChatBtn.disabled = isSending;

      statusPill.classList.remove('is-online', 'is-offline');
      if (backendStatus === 'online') {
        statusPill.classList.add('is-online');
        statusLabel.textContent = 'Server ready';
      } else if (backendStatus === 'offline') {
        statusPill.classList.add('is-offline');
        statusLabel.textContent = 'Server offline';
      } else {
        statusLabel.textContent = 'Checking…';
      }
    },
  };
}
