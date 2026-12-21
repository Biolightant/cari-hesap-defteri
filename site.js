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

selection.forEach(button => {
  button.addEventListener('click', () => {
    const screen = button.dataset.screen;
    selection.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
    screenImage.src = './assets/' + screen + '.webp';
    screenImage.alt = screens[screen];
    screenLink.href = screenImage.src;
    screenLink.setAttribute('aria-label', button.firstElementChild.textContent + ' ekranını büyüt');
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
document.querySelectorAll('[data-download]').forEach(link => openWith(link, download));

for (const dialog of [download, viewer]) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
