const easeOut = t => 1 - (1 - t) ** 3;
const easeInOut = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeBack = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

function animate(duration, onFrame, { delay = 0, ease = easeOut } = {}) {
  return new Promise(resolve => {
    const start = performance.now() + delay;

    function frame() {
      const t = Math.min(Math.max((performance.now() - start) / duration, 0), 1);
      onFrame(ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
