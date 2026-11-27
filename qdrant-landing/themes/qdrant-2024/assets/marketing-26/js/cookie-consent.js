/**
 * The footer's "Cookie Consent" button: opens the OneTrust consent banner (loaded by
 * common/analytics/body.html, except under hugo serve). Buttons marked data-cookie-consent.
 */
document.addEventListener('click', (event) => {
  const button = event.target instanceof Element && event.target.closest('[data-cookie-consent]');
  if (!button) return;
  window.OneTrust?.ToggleInfoDisplay?.();
});
