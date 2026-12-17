const themes = {
  light: {
    bg: '#f2eff8',
    blob1: '#dccfff',
    blob2: '#ffd9c7',
    blob3: '#c9f1e2',
    surface: 'rgba(255, 255, 255, 0.66)',
    surfaceSolid: '#ffffff',
    edge: 'rgba(255, 255, 255, 0.9)',
    shadow: 'rgba(60, 40, 120, 0.35)',
    ink: '#15131f',
    muted: '#6b6880',
    faint: '#a3a0b5',
    chip: 'rgba(21, 19, 31, 0.045)',
    chipStrong: 'rgba(21, 19, 31, 0.09)',
  },
  dark: {
    bg: '#0c0b12',
    blob1: '#2a1b63',
    blob2: '#3d1d2b',
    blob3: '#0f3a33',
    surface: 'rgba(255, 255, 255, 0.055)',
    surfaceSolid: '#17151f',
    edge: 'rgba(255, 255, 255, 0.08)',
    shadow: 'rgba(0, 0, 0, 0.6)',
    ink: '#f5f3fc',
    muted: '#a6a2bb',
    faint: '#6d6982',
    chip: 'rgba(255, 255, 255, 0.05)',
    chipStrong: 'rgba(255, 255, 255, 0.1)',
  },
};

function parseColor(value) {
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).concat(1);
  }
  return value.match(/[\d.]+/g).map(Number);
}

function mix(from, to, t) {
  const a = parseColor(from);
  const b = parseColor(to);
  const [r, g, bl, alpha] = a.map((v, i) => v + (b[i] - v) * t);
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(bl)}, ${alpha.toFixed(3)})`;
}

const cssName = key => '--' + key.replace(/([A-Z])/g, '-$1').replace(/(\d)/, '-$1').toLowerCase();

function paintTheme(from, to, t = 1) {
  const root = document.documentElement.style;
  for (const key of Object.keys(themes.light)) {
    root.setProperty(cssName(key), mix(themes[from][key], themes[to][key], t));
  }
}

let theme = 'light';
paintTheme('light', 'light');

async function toggleTheme() {
  const from = theme;
  theme = theme === 'light' ? 'dark' : 'light';
  const knob = document.querySelector('.theme-switch .knob');

  await animate(650, t => {
    paintTheme(from, theme, t);
    const x = theme === 'dark' ? t : 1 - t;
    knob.style.transform = `translateX(${x * 40}px)`;
  }, { ease: easeInOut });
}
