/**
 * View Tabs — Front / Back toggle above the mockup preview
 */
import { el, qs } from '../utils/dom.js';

/**
 * Render front/back view tabs.
 * @param {string} containerSelector
 * @param {string} activeView - 'front' | 'back'
 * @param {string} placement - 'front' | 'back' | 'both'
 * @param {Function} onTabChange - Called with 'front' | 'back'
 */
export function renderViewTabs(containerSelector, activeView, placement, onTabChange) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  const tabs = [
    { key: 'front', label: 'Front' },
    { key: 'back', label: 'Back' },
  ];

  const tabsEl = el('div', { class: 'view-tabs' },
    ...tabs.map(tab => {
      const isActive = tab.key === activeView;
      const isDisabled = (placement === 'front' && tab.key === 'back')
                      || (placement === 'back' && tab.key === 'front');

      const btn = el('button', {
        class: `view-tabs__tab ${isActive ? 'is-active' : ''} ${isDisabled ? 'is-disabled' : ''}`,
        disabled: isDisabled,
      }, tab.label);

      btn.addEventListener('click', () => {
        if (!isDisabled) onTabChange(tab.key);
      });

      return btn;
    })
  );

  container.appendChild(tabsEl);
}
