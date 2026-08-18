import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');
});
