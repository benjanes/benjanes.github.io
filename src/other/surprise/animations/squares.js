// Squares tumbling over their own corners: the old home page background
// (assets/js/home.js on master).
import { gsap } from 'gsap';
import { rotatePoint } from './geometry';

const SIZE = 3000;
const N_SQUARES = 10;
const ROTATION = Math.PI;
const DUR = 4;

const copyPt = pt => ({ ...pt });

export default function squares(canvas, color) {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 6;
  ctx.strokeStyle = color;

  class Square {
    constructor(x, y, d) {
      this.rotation = 0;
      this.indexOfRotation = 0;
      this.pts = [{ x, y }, { x: x + d, y }, { x: x + d, y: y + d }, { x, y: y + d }];
      this.rotatedPts = this.pts.map(copyPt);
    }

    rotate(a) {
      const ptOfRotation = this.pts[this.indexOfRotation];
      this.rotatedPts = this.pts.map(pt => rotatePoint(pt, a, ptOfRotation));
    }

    resetPtsArray(ptIdx) {
      // ensure that the last rotation is done on the current frame before we reset
      this.rotate(this.rotation);
      this.rotation = 0;
      this.pts = this.rotatedPts.slice(ptIdx).concat(this.rotatedPts.slice(0, ptIdx)).map(copyPt);
      this.rotatedPts = this.pts.map(copyPt);
    }

    draw() {
      this.rotate(this.rotation);
      const [p1, p2, p3, p4] = this.rotatedPts;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const step = SIZE / N_SQUARES;
  const at = k => step * ((N_SQUARES / 2) + k) - (step / 2);
  // [column, row, corner it turns on, direction, duration]
  const layout = [
    [-1, -1, 2, 1, DUR], [1, -1, 3, 0, DUR / 2], [1, 1, 0, 1, DUR], [-1, 1, 1, 0, DUR / 2],
    [-1, 3, 1, 0, DUR], [1, 3, 0, 1, DUR / 2], [-1, -3, 2, 1, DUR / 2], [1, -3, 3, 0, DUR],
  ];

  const all = layout.map(([col, row, corner, dir, dur]) => {
    const square = new Square(at(col), at(row), step);
    const tl = gsap.timeline({ repeat: -1 });
    tl
      .call(() => { square.indexOfRotation = corner; }, null, 0)
      .to(square, {
        duration: dur,
        rotation: ROTATION,
        ease: 'back.inOut(2)',
        onComplete: () => square.resetPtsArray(dir ? 3 : 1),
      }, 0);
    return { square, tl };
  });

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    all.forEach(({ square }) => square.draw());
  }

  gsap.ticker.add(draw);
  return () => {
    gsap.ticker.remove(draw);
    all.forEach(({ tl }) => tl.kill());
  };
}
