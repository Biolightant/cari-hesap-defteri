// A set of curved engravings inspired by the fine lines on banknotes.
function drawWaves() {
  const upper = document.querySelector('#wire-a');
  const lower = document.querySelector('#wire-b');
  const addCurve = (parent, curve) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', curve);
    parent.append(line);
  };

  for (let i = 0; i < 47; i++) {
    const t = i / 46;
    addCurve(upper, `M 0 ${475 + t * 204}
      C ${269 + t * 34} ${472 + t * 236}, ${222 + t * 63} ${180 + t * 48}, ${423 + t * 12} ${225 + t * 120}
      S ${679 + t * 45} ${704 - t * 145}, ${884 + t * 49} ${402 - t * 204}
      S 1150 ${176 + t * 114}, 1320 ${229 + t * 148}`);
  }
  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    addCurve(lower, `M -10 ${320 + t * 197}
      C ${266 + t * 80} ${407 + t * 65}, ${318 + t * 22} ${700 - t * 99}, ${525 + t * 38} ${582 - t * 115}
      S ${794 + t * 53} ${248 + t * 255}, ${963 + t * 35} ${453 + t * 103}
      S 1171 ${672 - t * 219}, 1295 ${438 - t * 148}`);
  }
}

drawWaves();

const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
function setMenu(isOpen) {
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Menüyü kapat' : 'Menüyü aç');
  menu.classList.toggle('open', isOpen);
}

menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const screens = {
  'firma-detayi': 'Yıldız Tekstil’in TL, USD ve EUR bakiyeleri ve evrak hareketleri',
  'ana-sayfa': 'Firma listesi ile TL, USD ve EUR toplamları',
  'pdf-ozeti': 'Hesap özetinin PDF görüntüsü'
};
const selection = document.querySelectorAll('[data-screen]');
const screenLink = document.querySelector('.display-screen');
const screenImage = screenLink.querySelector('img');

function revealScreen(button) {
  if (!window.matchMedia('(max-width: 47rem)').matches) return;
  const bounds = screenImage.getBoundingClientRect();
  const viewport = window.visualViewport?.height || window.innerHeight;
  if (bounds.bottom <= viewport) return;
  // Keep the selected description in view, even on short screens.
  const available = button.getBoundingClientRect().top - 12;
  const distance = Math.min(bounds.bottom - viewport + 12, available);
  if (distance > 0) {
    window.scrollBy({
      top: distance,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }
}

selection.forEach(button => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') {
      revealScreen(button);
      return;
    }
    const screen = button.dataset.screen;
    selection.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
    screenImage.src = './assets/' + screen + '.webp';
    screenImage.alt = screens[screen];
    screenLink.href = screenImage.src;
    screenLink.setAttribute('aria-label', button.firstElementChild.textContent + ' ekranını büyüt');
    revealScreen(button);
  });
});

const download = document.querySelector('#download-dialog');
const viewer = document.querySelector('#viewer');
const enlarged = viewer.querySelector('img');

function openWith(link, dialog) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dialog === viewer) {
      enlarged.src = link.href;
      enlarged.alt = link.querySelector('img').alt;
    }
    dialog.showModal();
  });
}
document.querySelectorAll('[data-zoom]').forEach(link => openWith(link, viewer));
// Keep the source list explicit. Never forward raw query strings or visitor IDs.
function campaignFor(locationHref, referringPage) {
  const params = new URL(locationHref).searchParams;
  const source = (params.get('utm_source') || '').trim().toLowerCase();
  const channels = {
    instagram: 'instagram', ig: 'instagram', whatsapp: 'whatsapp', wa: 'whatsapp',
    forum: 'forum', excel: 'forum', excel_forum: 'forum', facebook: 'facebook',
    google_ads: 'google_ads', googleads: 'google_ads'
  };
  if (Object.prototype.hasOwnProperty.call(channels, source)) return 'chd_' + channels[source];
  if (params.has('gclid') || (source === 'google' && params.get('utm_medium') === 'cpc')) return 'chd_google_ads';
  try {
    const host = new URL(referringPage).hostname;
    for (const network of ['instagram', 'facebook', 'whatsapp']) {
      if (host === network + '.com' || host.endsWith('.' + network + '.com')) return 'chd_' + network;
    }
  } catch { /* No referrer available. */ }
  return 'chd_web';
}

function detectStore(device) {
  if (/Windows Phone/i.test(device.userAgent)) return null;
  if (/Android/i.test(device.userAgent) || device.userAgentData?.platform === 'Android') return 'android';
  if (/iPhone|iPad|iPod/i.test(device.userAgent) ||
      (device.platform === 'MacIntel' && device.maxTouchPoints > 1)) return 'ios';
  return null;
}

function configureDownloads() {
  const campaign = campaignFor(window.location.href, document.referrer);
  const store = detectStore(navigator);
  let direct;
  for (const link of document.querySelectorAll('[data-store]')) {
    const url = new URL(link.href);
    if (link.dataset.store === 'ios') {
      url.searchParams.set('ct', campaign);
    } else {
      url.searchParams.set('utm_source', campaign);
      url.searchParams.set('referrer', 'utm_source=' + campaign + '&utm_medium=referral&utm_campaign=CariHesapDefteri');
    }
    link.href = url.href;
    if (store === link.dataset.store) direct = link.href;
    if (store && link.closest('.store-links')) link.hidden = store !== link.dataset.store;
  }
  for (const link of document.querySelectorAll('[data-download]')) {
    if (direct) {
      link.href = direct;
      link.classList.add('direct-store');
      link.setAttribute('aria-label', store === 'ios' ? 'App Store’dan indir' : 'Google Play’den indir');
    } else {
      openWith(link, download);
    }
  }
}
configureDownloads();


for (const dialog of [download, viewer]) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
