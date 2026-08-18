import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { showToast } from './components/toast.js';
import { resetPassword } from './api/auth.js';
import { qs } from './utils/dom.js';
import { showFieldErrors, clearFieldErrors } from './utils/form-errors.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const email = params.get('email');

  if (!token || !email) {
    qs('#form-error').textContent = 'Invalid or expired reset link. Please request a new one.';
    qs('#form-error').hidden = false;
    qs('#reset-form button[type="submit"]').disabled = true;
    return;
  }

  const form = qs('#reset-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = qs('#form-error');
    errEl.hidden = true;
    clearFieldErrors(form);

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Updating...';

    try {
      await resetPassword({
        email,
        token,
        password: qs('#password').value,
        password_confirmation: qs('#password_confirmation').value,
      });
      showToast('Password updated! Redirecting to login...', 'success');
      setTimeout(() => { window.location.href = '/login/'; }, 1500);
    } catch (e) {
      const errors = e.body?.errors;
      if (errors) showFieldErrors(form, errors);
      const msg = e.body?.message || 'Failed to reset password. The link may have expired.';
      errEl.textContent = msg;
      errEl.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Update Password';
    }
  });
});
