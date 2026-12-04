// A lattice whose points swing around their cells: the old about page
// background (assets/js/about.js on master).
import { gsap } from 'gsap';
import { rotatePoint } from './geometry';

const SIZE = 1600;
const STEPS = 8;

export default function lattice(canvas, color) {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = color;

  const step = SIZE / STEPS;
  const maxR = step / 2;
  const opts = { angle: 0 };

  // Out and back over two minutes and twenty seconds, then again.
  const tl = gsap.timeline({ repeat: -1 })
    .to(opts, { duration: 70, angle: Math.PI * (3.82 * 3), ease: 'power1.inOut' })
    .to(opts, { duration: 70, angle: 0, ease: 'power1.inOut' });

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const cols = [];
    const rows = [];

    for (let y = 0; step * y < SIZE - (step * 2); y++) {
      cols.push([]);
      for (let x = 0; step * x < SIZE - (step * 2); x++) {
        if (!rows[x]) rows.push([]);

        const corner = { x: x * step + step / 2, y: y * step + step / 2 };
        const cellCenter = { x: corner.x + maxR, y: corner.y + (maxR * 2) };

        let correctionRTL = (STEPS - x + y) / STEPS;
        if (correctionRTL > 1) correctionRTL = 1 - (correctionRTL - 1);

        const angle = opts.angle * Math.PI * correctionRTL * 2;
        const pt = rotatePoint({ x: cellCenter.x + maxR, y: cellCenter.y }, angle, cellCenter);
        cols[cols.length - 1].push(pt);
        rows[x].push(pt);
      }
    }

    [...rows, ...cols].forEach(line => {
      ctx.beginPath();
      ctx.moveTo(line[0].x, line[0].y);
      line.forEach(pt => ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
    });
  }

  gsap.ticker.add(draw);
  return () => {
    gsap.ticker.remove(draw);
    tl.kill();
  };
}
