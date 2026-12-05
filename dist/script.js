const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const fullscreenButton = document.querySelector('.fullscreen-toggle');
const fullscreenStatus = document.querySelector('.fullscreen-status');
let fullscreenNoticeTimer;

function syncFullscreenButton() {
  const active = Boolean(document.fullscreenElement);
  fullscreenButton.setAttribute('aria-pressed', String(active));
  fullscreenButton.setAttribute('aria-label', active ? 'Exit full screen' : 'Enter full screen');
  fullscreenButton.title = active ? 'Exit full screen' : 'Enter full screen';
  fullscreenButton.querySelector('span').textContent = active ? 'Exit full screen' : 'Full screen';
}

fullscreenButton.addEventListener('click', async () => {
  fullscreenStatus.textContent = '';
  clearTimeout(fullscreenNoticeTimer);
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      if (!document.documentElement.requestFullscreen) throw new Error('Fullscreen unavailable');
      await document.documentElement.requestFullscreen();
    }
  } catch {
    fullscreenStatus.textContent = 'Full screen is unavailable here. On a PC, open the site in Chrome or Edge and press F11.';
    fullscreenNoticeTimer = setTimeout(() => { fullscreenStatus.textContent = ''; }, 8000);
  }
  syncFullscreenButton();
});
document.addEventListener('fullscreenchange', syncFullscreenButton);
syncFullscreenButton();
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) toggle.setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});
document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => { document.querySelector('#service').value = link.dataset.service; });
});
document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelector('#enquiry-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = `Cleaning enquiry — ${data.get('business') || data.get('name')}`;
  const body = `Hello No.1 Dream Clean,\n\nI'd like to discuss cleaning for my premises.\n\nName: ${data.get('name')}\nBusiness / building: ${data.get('business') || 'Not supplied'}\nEmail: ${data.get('email')}\nPremises: ${data.get('service') || 'To discuss'}\nSite postcode: ${data.get('postcode') || 'To discuss'}\nFrequency: ${data.get('frequency') || 'To discuss'}\n\n${data.get('message')}\n\nMany thanks,\n${data.get('name')}`;
  window.location.href = `mailto:dreamcleanno1ltd@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.querySelector('#form-status').textContent = 'Your enquiry email is ready to open. If no email app opens, call us on 07498 294776 or email dreamcleanno1ltd@gmail.com directly. Nothing has been sent by this website.';
});
