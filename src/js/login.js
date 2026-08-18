import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { showToast } from './components/toast.js';
import { login, requestMagicLink } from './api/auth.js';
import { setAuth, isLoggedIn } from './stores/auth.js';
import { qs } from './utils/dom.js';
import { showFieldErrors, clearFieldErrors } from './utils/form-errors.js';

document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn()) { window.location.href = '/account/'; return; }

  renderNav('#nav-container');
  renderFooter('#footer-container');

  // Email + password login
  const loginForm = qs('#login-form');
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = qs('#form-error');
    errEl.hidden = true;
    clearFieldErrors(loginForm);
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
      const res = await login({
        email: qs('#email').value,
        password: qs('#password').value,
      });
      setAuth(res.token, res.user);
      showToast('Welcome back!', 'success');
      setTimeout(() => { window.location.href = '/account/'; }, 500);
    } catch (e) {
      const errors = e.body?.errors;
      if (errors) showFieldErrors(loginForm, errors);
      const msg = e.body?.message || 'Invalid email or password.';
      errEl.textContent = msg;
      errEl.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });

  // Magic link
  const magicForm = qs('#magic-link-form');
  magicForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = qs('#magic-error');
    const successEl = qs('#magic-success');
    errEl.hidden = true;
    successEl.hidden = true;
    clearFieldErrors(magicForm);
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      await requestMagicLink(qs('#magic-email').value);
      successEl.textContent = 'Check your email for a sign-in link!';
      successEl.hidden = false;
      btn.textContent = 'Link Sent';
    } catch (e) {
      const errors = e.body?.errors;
      if (errors) showFieldErrors(magicForm, errors);
      const msg = e.body?.message || 'Failed to send magic link.';
      errEl.textContent = msg;
      errEl.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Send Magic Link';
    }
  });
});
