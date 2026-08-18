/**
 * Navigation — editorial thin bar
 * Includes cart badge and auth-aware links
 */
import { el, qs } from '../utils/dom.js';
import { isLoggedIn, getUser, onAuthChange } from '../stores/auth.js';
import { getCartCount, onCartChange } from '../stores/cart.js';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Create Your Design', href: '/customize/' },
];

export function renderNav(containerSelector) {
  const container = qs(containerSelector);
  if (!container) return;

  const currentPath = window.location.pathname;

  const buildLink = (link, extra = '') => {
    const isActive = link.href === '/'
      ? currentPath === '/' || currentPath === '/index.html'
      : currentPath.startsWith(link.href);
    return el('a', {
      href: link.href,
      class: `site-nav__link ${extra} ${isActive ? 'is-active' : ''}`.trim(),
    }, link.label);
  };

  // Cart badge
  const cartCount = el('span', { class: 'site-nav__cart-count' }, String(getCartCount() || ''));
  const cartLink = el('a', { href: '/cart/', class: 'site-nav__cart-link' },
    el('span', { class: 'site-nav__cart-icon', html: cartSvg() }),
    cartCount,
  );
  if (!getCartCount()) cartCount.hidden = true;

  onCartChange(count => {
    cartCount.textContent = count > 0 ? String(count) : '';
    cartCount.hidden = !count;
  });

  // Auth link
  const authLink = el('a', {
    href: isLoggedIn() ? '/account/' : '/login/',
    class: 'site-nav__link',
  }, isLoggedIn() ? (getUser()?.first_name || 'Account') : 'Login');

  onAuthChange((loggedIn, user) => {
    authLink.href = loggedIn ? '/account/' : '/login/';
    authLink.textContent = loggedIn ? (user?.first_name || 'Account') : 'Login';
  });

  const desktopLinks = el('nav', { class: 'site-nav__desktop-links' },
    ...NAV_LINKS.map(l => buildLink(l)),
    authLink,
    cartLink,
  );

  const toggle = el('button', {
    class: 'site-nav__toggle',
    'aria-label': 'Menu',
    html: '<span></span><span></span><span></span>',
  });

  const mobileMenu = el('div', { class: 'site-nav__mobile-menu' },
    ...NAV_LINKS.map(l => buildLink(l)),
    el('a', { href: isLoggedIn() ? '/account/' : '/login/', class: 'site-nav__link' },
      isLoggedIn() ? 'Account' : 'Login'),
    el('a', { href: '/cart/', class: 'site-nav__link' }, 'Cart'),
  );

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('is-open');
    mobileMenu.classList.toggle('is-open');
  });

  const logo = el('a', { href: '/', class: 'site-nav__logo' }, 'Christin Ink Ideas');

  const inner = el('div', { class: 'site-nav__inner' }, logo, desktopLinks, toggle);
  const nav = el('header', { class: 'site-nav' }, inner, mobileMenu);
  container.appendChild(nav);

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        nav.classList.toggle('is-scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  });
}

function cartSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>';
}
