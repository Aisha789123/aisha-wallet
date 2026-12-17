// Scripted walkthrough for screen recordings. Open index.html#tour to play it.

const stage = document.querySelector('.stage');
const camera = { scale: 1, x: 0, y: 0 };
const pointer = { x: 760, y: 560 };

function placeCamera() {
  stage.style.transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`;
}

// Screen position of an element's centre, converted to stage coordinates
function spot(selector, dx = 0, dy = 0) {
  const box = document.querySelector(selector).getBoundingClientRect();
  return {
    x: (box.left + box.width / 2 - camera.x) / camera.scale + dx,
    y: (box.top + box.height / 2 - camera.y) / camera.scale + dy,
  };
}

async function zoomTo(scale, focus, duration = 650) {
  const from = { ...camera };
  const width = innerWidth;
  const height = innerHeight;
  const clamp = (value, min) => Math.min(0, Math.max(min, value));
  const to = {
    scale,
    x: clamp(width / 2 - focus.x * scale, width * (1 - scale)),
    y: clamp(height / 2 - focus.y * scale, height * (1 - scale)),
  };

  await animate(duration, t => {
    camera.scale = from.scale + (to.scale - from.scale) * t;
    camera.x = from.x + (to.x - from.x) * t;
    camera.y = from.y + (to.y - from.y) * t;
    placeCamera();
  }, { ease: easeInOut });
}

const zoomOut = (duration = 550) => zoomTo(1, { x: innerWidth / 2, y: innerHeight / 2 }, duration);

function cursorElement() {
  let el = document.querySelector('.cursor');
  if (!el) {
    el = document.createElement('div');
    el.className = 'cursor';
    el.style.position = 'absolute';
    el.innerHTML = `
      <svg viewBox="0 0 24 24" width="26" height="26">
        <path d="M5 3l14 8.2-6.1 1.4-3.2 5.6z" fill="#15131f" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`;
    stage.append(el);
  }
  return el;
}

function placePointer() {
  cursorElement().style.transform = `translate(${pointer.x - 5}px, ${pointer.y - 3}px)`;
}

async function moveTo(target, duration = 600) {
  const from = { ...pointer };
  await animate(duration, t => {
    pointer.x = from.x + (target.x - from.x) * t;
    pointer.y = from.y + (target.y - from.y) * t - Math.sin(Math.PI * t) * 30;
    placePointer();
  }, { ease: easeInOut });
}

async function press() {
  const ring = document.createElement('div');
  ring.className = 'ripple';
  ring.style.position = 'absolute';
  ring.style.left = pointer.x + 'px';
  ring.style.top = pointer.y + 'px';
  stage.append(ring);

  const arrow = cursorElement().querySelector('svg');
  animate(180, t => { arrow.style.transform = `scale(${1 - Math.sin(Math.PI * t) * 0.2})`; });
  animate(450, t => {
    ring.style.transform = `scale(${0.4 + t})`;
    ring.style.opacity = 1 - t;
  }).then(() => ring.remove());
  await wait(120);
}

async function clickOn(selector, { dx = 0, dy = 0, duration = 600 } = {}) {
  await moveTo(spot(selector, dx, dy), duration);
  await press();
  document.querySelector(selector).click();
}

async function playTour() {
  placePointer();

  await moveTo(spot('[data-stack]', 40, 30), 800);
  zoomTo(1.5, spot('[data-stack]', -60, 10), 700);
  await wait(250);
  await clickOn('[data-stack]', { dx: 20, dy: 20, duration: 450 });
  await wait(750);

  await zoomOut();
  await clickOn('.nav-item[data-page="cards"]', { dx: -30 });
  await wait(350);

  await zoomTo(1.4, spot('[data-flip]', 0, 30), 650);
  await clickOn('[data-flip]', { dx: 70, dy: 40, duration: 400 });
  await wait(900);
  await clickOn('[data-flip]', { dx: 90, dy: 30, duration: 250 });
  await wait(750);

  await zoomTo(1.2, spot('[data-toggle="freeze"]', -260, 120), 600);
  await clickOn('[data-toggle="freeze"]', { duration: 550 });
  await wait(600);

  await zoomOut();
  await clickOn('.nav-item[data-page="analytics"]', { dx: -30 });
  await wait(700);
  await clickOn('.theme-switch', { duration: 600 });
  await wait(650);

  await clickOn('.nav-item[data-page="transfer"]', { dx: -30, duration: 700 });
  await wait(450);
  await clickOn('[data-contact="Noor Haddad"]', { duration: 550 });
  await clickOn('[data-quick="250"]', { duration: 450 });
  await zoomTo(1.35, spot('.send', 0, 40), 600);
  await clickOn('[data-send]', { dx: 30, duration: 450 });
  await wait(2100);

  document.documentElement.dataset.tourDone = '';
}

if (location.hash === '#tour') {
  playTour();
}
