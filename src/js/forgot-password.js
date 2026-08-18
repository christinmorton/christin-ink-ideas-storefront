import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { forgotPassword } from './api/auth.js';
import { qs } from './utils/dom.js';
import { showFieldErrors, clearFieldErrors } from './utils/form-errors.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  const form = qs('#forgot-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = qs('#form-error');
    const successEl = qs('#form-success');
    errEl.hidden = true;
    successEl.hidden = true;
    clearFieldErrors(form);

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      await forgotPassword(qs('#email').value);
      successEl.textContent = 'Check your email for a password reset link.';
      successEl.hidden = false;
      btn.textContent = 'Link Sent';
    } catch (e) {
      const errors = e.body?.errors;
      if (errors) showFieldErrors(form, errors);
      const msg = e.body?.message || 'Failed to send reset link. Please try again.';
      errEl.textContent = msg;
      errEl.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Send Reset Link';
    }
  });
});
