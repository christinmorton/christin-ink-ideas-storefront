/**
 * Inline field error helpers for Laravel validation responses.
 * Expects errors in { field_name: ['message', ...] } format.
 */

export function showFieldErrors(form, errors) {
  clearFieldErrors(form);
  for (const [field, messages] of Object.entries(errors)) {
    const id = field.replace(/_/g, '-');
    const input = form.querySelector(`#${id}`);
    if (!input) continue;
    input.classList.add('is-invalid');
    const errDiv = document.createElement('div');
    errDiv.className = 'field-error';
    errDiv.textContent = messages[0];
    input.parentElement.appendChild(errDiv);
  }
}

export function clearFieldErrors(form) {
  form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
  form.querySelectorAll('.field-error').forEach(el => el.remove());
}
