import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { showToast } from './components/toast.js';
import { register } from './api/auth.js';
import { setAuth, isLoggedIn } from './stores/auth.js';
import { qs } from './utils/dom.js';
import { showFieldErrors, clearFieldErrors } from './utils/form-errors.js';

document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn()) { window.location.href = '/account/'; return; }

  renderNav('#nav-container');
  renderFooter('#footer-container');

  const form = qs('#register-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = qs('#form-error');
    errEl.hidden = true;
    clearFieldErrors(form);
    const btn = e.target.querySelector('button[type="submit"]');

    const password = qs('#password').value;
    const confirm = qs('#password-confirm').value;
    if (password !== confirm) {
      errEl.textContent = 'Passwords do not match.';
      errEl.hidden = false;
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Creating account...';

    try {
      const res = await register({
        first_name: qs('#first-name').value,
        last_name: qs('#last-name').value,
        email: qs('#email').value,
        password,
        password_confirmation: confirm,
      });
      setAuth(res.token, res.user);
      showToast('Account created!', 'success');
      setTimeout(() => { window.location.href = '/account/'; }, 500);
    } catch (e) {
      const errors = e.body?.errors;
      if (errors) showFieldErrors(form, errors);
      const msg = errors
        ? Object.values(errors).flat().join(' ')
        : (e.body?.message || 'Registration failed.');
      errEl.textContent = msg;
      errEl.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Create Account';
    }
  });
});
