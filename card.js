"use strict";

const scene = document.querySelector('.scene');
const cover = document.getElementById('cover');
const wish = document.getElementById('wish');
const constellation = document.getElementById('constellation');
const final = document.getElementById('final');
const album = document.getElementById('album');
const albumButton = document.getElementById('show-album');
const photo = document.getElementById('photo');
const photoCaption = document.getElementById('photo-caption');
const photoStatus = document.getElementById('photo-status');
const photoDots = document.getElementById('photo-dots');
const previous = document.getElementById('prev-photo');
const nextPhoto = document.getElementById('next-photo');
const openButton = document.getElementById('open');
const envelopeButton = document.getElementById('envelope-button');
const blowButton = document.getElementById('blow');
const cakeButton = document.getElementById('cake-button');
const readButton = document.getElementById('read-letter');
const starButtons = [...document.querySelectorAll('.wish-star')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
const palette = ['#ffc9a6', '#f5a5bb', '#f2d8f7', '#ffe1a4'];
let width = 0;
let height = 0;
let particles = [];
let started = null;
let frame = 0;
let giftKey;
let captions = [];
let photoIndex = 0;
const photoCache = new Map();

function resize() {
  if (!ctx) return;
  const bounds = scene.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw(performance.now());
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < 70; i++) {
    const x = ((i * 137.508 + 11) % 100) / 100 * width;
    const y = ((i * 79.43 + 6) % 100) / 100 * height;
    const size = i % 11 === 0 ? 3.1 : .7 + (i % 4) * .23;
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = .28 + (i % 5) * .12;
    if (i % 11 === 0) {
      ctx.fillRect(x - size, y - .42, size * 2, .84);
      ctx.fillRect(x - .42, y - size, .84, size * 2);
    } else {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (particles.length && started !== null) {
    const elapsed = (time - started) / 1000;
    for (const piece of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 1.65);
      ctx.translate(width * piece.originX + piece.vx * elapsed,
        height * .43 + piece.vy * elapsed + 155 * elapsed ** 2);
      ctx.rotate(piece.rotation * elapsed);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.size / 2, -1.2, piece.size, 2.4);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

function animate(time) {
  if (started === null) started = time;
  draw(time);
  if (time - started < 1650) frame = requestAnimationFrame(animate);
  else {
    particles = [];
    frame = 0;
    started = null;
  }
}

function celebrate() {
  if (!ctx || motion.matches) return;
  cancelAnimationFrame(frame);
  started = null;
  particles = Array.from({ length: 94 }, (_, i) => {
    const direction = i % 2 === 0 ? 1 : -1;
    return {
      originX: direction === 1 ? .16 : .84,
      vx: direction * (20 + Math.random() * width * .73),
      vy: -(60 + Math.random() * 270),
      rotation: (Math.random() - .5) * 12,
      size: 3 + Math.random() * 5,
      color: palette[i % palette.length]
    };
  });
  frame = requestAnimationFrame(animate);
}

function changeChapter(current, next, step, focus) {
  current.hidden = true;
  current.classList.remove('revealed');
  next.hidden = false;
  next.classList.add('revealed');
  scene.dataset.step = step;
  window.scrollTo(0, 0);
  focus.focus({ preventScroll: true });
  resize();
}

function openEnvelope() {
  if (scene.dataset.step !== 'envelope') return;
  openButton.disabled = envelopeButton.disabled = true;
  scene.dataset.step = 'opening';
  setTimeout(() => changeChapter(cover, wish, 'wish', document.getElementById('wish-title')),
    motion.matches ? 0 : 860);
}

function blowCandle() {
  if (scene.dataset.step !== 'wish') return;
  blowButton.disabled = cakeButton.disabled = true;
  scene.dataset.step = 'blowing';
  setTimeout(() => {
    changeChapter(wish, constellation, 'constellation', document.getElementById('stars-title'));
    celebrate();
  }, motion.matches ? 0 : 370);
}

openButton.addEventListener('click', openEnvelope);
envelopeButton.addEventListener('click', openEnvelope);
blowButton.addEventListener('click', blowCandle);
cakeButton.addEventListener('click', blowCandle);

for (const star of starButtons) {
  star.addEventListener('click', () => {
    const expanded = star.getAttribute('aria-expanded') !== 'true';
    star.setAttribute('aria-expanded', String(expanded));
    document.getElementById(star.getAttribute('aria-controls')).hidden = !expanded;
    readButton.disabled = !starButtons.every(button => button.getAttribute('aria-expanded') === 'true');
    resize();
  });
}

readButton.addEventListener('click', () => {
  changeChapter(constellation, final, 'letter', document.getElementById('final-title'));
  celebrate();
});

document.getElementById('revisit').addEventListener('click', () => {
  changeChapter(final, constellation, 'constellation', document.getElementById('stars-title'));
});

document.getElementById('replay').addEventListener('click', () => {
  cancelAnimationFrame(frame);
  particles = [];
  started = null;
  openButton.disabled = envelopeButton.disabled = false;
  blowButton.disabled = cakeButton.disabled = false;
  for (const star of starButtons) {
    star.setAttribute('aria-expanded', 'false');
    document.getElementById(star.getAttribute('aria-controls')).hidden = true;
  }
  readButton.disabled = true;
  photoIndex = 0;
  changeChapter(final, cover, 'envelope', openButton);
});

window.addEventListener('resize', resize);
resize();

function fillLetter(gift) {
  document.getElementById('dedication').textContent = gift.dedication;
  document.getElementById('birthday-title').textContent = gift.title;
  document.querySelectorAll('[data-recipient]').forEach(element => { element.textContent = gift.recipient; });
  document.getElementById('signature').textContent = gift.signature;
  document.getElementById('message').replaceChildren(...gift.message.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  }));
  gift.stars.forEach((text, index) => {
    document.getElementById(starButtons[index].getAttribute('aria-controls')).textContent = text;
  });
  captions = gift.captions ?? [];
  albumButton.hidden = captions.length === 0;
  for (let index = 0; index < captions.length; index++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', '第 ' + (index + 1) + ' 张照片');
    dot.addEventListener('click', () => showPhoto(index));
    photoDots.append(dot);
  }
}

async function decryptFile(path, key) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Could not load card content');
  const contents = new Uint8Array(await response.arrayBuffer());
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: contents.slice(0, 12) }, key, contents.slice(12));
}

async function loadGift() {
  const token = window.location.hash.slice(1);
  if (!token) return;
  const dedication = document.getElementById('dedication');
  dedication.textContent = '正在打开你的生日信…';
  openButton.disabled = envelopeButton.disabled = true;
  try {
    if (!/^[a-zA-Z0-9_-]{43}$/.test(token)) throw new Error('Invalid gift key');
    const raw = Uint8Array.from(atob(token.replace(/-/g, '+').replace(/_/g, '/') + '='), char => char.charCodeAt(0));
    giftKey = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const plaintext = await decryptFile('gift.bin', giftKey);
    fillLetter(JSON.parse(new TextDecoder().decode(plaintext)));
    openButton.disabled = envelopeButton.disabled = false;
  } catch {
    dedication.textContent = '这封信暂时打不开，请重新扫描原来的二维码。';
  }
}

function loadPhoto(index) {
  if (!photoCache.has(index)) {
    photoCache.set(index, decryptFile('photos/' + (index + 1) + '.bin', giftKey)
      .then(bytes => URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })))
      .catch(error => { photoCache.delete(index); throw error; }));
  }
  return photoCache.get(index);
}

async function showPhoto(index) {
  if (index < 0 || index >= captions.length) return;
  photoIndex = index;
  previous.disabled = index === 0;
  nextPhoto.disabled = index === captions.length - 1;
  [...photoDots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  photo.hidden = true;
  photo.classList.remove('fresh');
  photoCaption.textContent = captions[index];
  photoStatus.textContent = '照片打开中…';
  try {
    const url = await loadPhoto(index);
    if (photoIndex !== index || album.hidden) return;
    photo.src = url;
    photo.alt = captions[index];
    photo.hidden = false;
    photo.classList.add('fresh');
    photoStatus.textContent = '';
    if (index + 1 < captions.length) loadPhoto(index + 1).catch(() => {});
  } catch {
    if (photoIndex === index && !album.hidden) photoStatus.textContent = '照片暂时打不开，点下方圆点可重试。';
  }
}

albumButton.addEventListener('click', () => {
  changeChapter(final, album, 'album', document.getElementById('album-title'));
  showPhoto(photoIndex);
});
document.getElementById('back-letter').addEventListener('click', () => {
  changeChapter(album, final, 'letter', document.getElementById('final-title'));
});
previous.addEventListener('click', () => showPhoto(photoIndex - 1));
nextPhoto.addEventListener('click', () => showPhoto(photoIndex + 1));
document.addEventListener('keydown', event => {
  if (album.hidden) return;
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});
let swipeStart;
const polaroid = document.getElementById('polaroid');
polaroid.addEventListener('touchstart', event => {
  const touch = event.touches[0];
  swipeStart = event.touches.length === 1 ? [touch.clientX, touch.clientY] : undefined;
}, { passive: true });
polaroid.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipeStart[0];
  const dy = touch.clientY - swipeStart[1];
  swipeStart = undefined;
  if (Math.abs(dx) >= 34 && Math.abs(dx) > Math.abs(dy) * 1.4) showPhoto(photoIndex + (dx < 0 ? 1 : -1));
}, { passive: true });
polaroid.addEventListener('touchcancel', () => { swipeStart = undefined; }, { passive: true });

loadGift();
