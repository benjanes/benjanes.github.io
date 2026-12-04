// A random warm background and a stroke color from the same hue family, as
// dark or as light as it needs to be for strong contrast against it.

const MIN_CONTRAST = 7; // WCAG AAA for text; plenty for 2px lines

const random = (min, max) => min + Math.random() * (max - min);

function hslToRgb(h, s, l) {
  s /= 100;
  l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

const luminance = rgb => {
  const [r, g, b] = rgb.map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const css = ({ h, s, l }) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;

// Warm: from rose (340) round through red and orange to golden yellow (55).
const warmHue = () => random(340, 415) % 360;
const hueDistance = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

export function randomTheme(avoidHue = null) {
  let h = warmHue();
  while (avoidHue !== null && hueDistance(h, avoidHue) < 20) h = warmHue();

  // A light background with a dark stroke, or a deep one with a light stroke.
  const light = Math.random() < 0.5;
  const bg = { h, s: random(60, 90), l: light ? random(70, 86) : random(26, 40) };
  const fg = { h: (h + random(-20, 20) + 360) % 360, s: random(70, 95), l: light ? 22 : 82 };

  // Push the stroke darker (or lighter), then the background, until they contrast.
  while (contrast(hslToRgb(bg.h, bg.s, bg.l), hslToRgb(fg.h, fg.s, fg.l)) < MIN_CONTRAST) {
    if (light ? fg.l > 6 : fg.l < 97) fg.l += light ? -2 : 2;
    else bg.l += light ? 2 : -2;
  }

  return { hue: h, background: css(bg), color: css(fg) };
}
