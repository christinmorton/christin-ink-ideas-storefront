import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  // Accordion toggle
  document.querySelectorAll('.faq-item__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('is-open');

      // Close all others
      document.querySelectorAll('.faq-item.is-open').forEach(open => {
        open.classList.remove('is-open');
      });

      // Toggle the clicked one
      if (!wasOpen) item.classList.add('is-open');
    });
  });
});
