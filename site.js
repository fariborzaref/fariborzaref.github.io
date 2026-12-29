// Shared navigation for the profile and the interactive labs.
const menu = document.querySelector('#site-nav');
const toggle = document.querySelector('.nav-toggle');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
});
window.matchMedia('(max-width: 980px)').addEventListener('change', () => setMenu(false));

document.querySelectorAll('[data-year]').forEach(year => {
  year.textContent = new Date().getFullYear();
});

const topButton = document.querySelector('.scroll-top');
if (topButton) {
  const showButton = () => { topButton.hidden = window.scrollY < window.innerHeight; };
  showButton();
  window.addEventListener('scroll', showButton, { passive: true });
  topButton.addEventListener('click', () => {
    document.querySelector('.brand').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });
}
