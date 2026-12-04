// Points drifting in from a ring, some joined up as they go, the whole thing
// slowly turning: the old work page background (assets/js/work.js on master).
import { gsap } from 'gsap';
import { rotatePoint } from './geometry';

const SIZE = 2000;
const POINT_COUNT = 20;
const CONNECTION_COUNT = 6;
const DOT_RADIUS = 6;
const HALO_RADIUS = 20;
const MIN_LINE_WIDTH = 2;
const MAX_LINE_WIDTH = 4;
const POINT_DURATION = 6;
const FADE_DURATION = POINT_DURATION * 0.1;
const CONNECTION_DURATIONS = [0.5, 1, 2, 2.5].map(x => x / 1.5);

const makeArr = n => Array(n).fill(null);

export default function orbit(canvas, color) {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  const center = { x: SIZE / 2, y: SIZE / 2 };
  const circleRadius = SIZE / 2;
  const minRadius = circleRadius / 8;
  const startBasePoint = { ...center, x: center.x + circleRadius };
  const connectionBasePoints = CONNECTION_DURATIONS.map(dur => ({
    ...center, x: center.x + (circleRadius - ((circleRadius - minRadius) * (dur / POINT_DURATION))),
  }));
  const endBasePoint = { ...center, x: center.x + minRadius };
  const angleStep = Math.PI * 2 / POINT_COUNT;

  const timelines = [];
  let connections = [];

  // Two rings of points, half a cycle apart; each time a ring starts over,
  // the connections move on to its points.
  const points = [0, 1].map(arrIdx => {
    const angleAdjust = arrIdx ? 0 : angleStep / 2;
    const tl = gsap.timeline({
      repeat: -1,
      delay: arrIdx ? 0 : POINT_DURATION / 2,
      onRepeat: () => formConnections(arrIdx),
    });
    timelines.push(tl);

    return makeArr(POINT_COUNT).map((_, ptIdx) => {
      const angle = (angleStep * ptIdx) + angleAdjust;
      const { x, y } = rotatePoint(startBasePoint, angle, center);
      const finalPoint = rotatePoint(endBasePoint, angle, center);
      const pt = {
        initialX: x,
        initialY: y,
        connection: null,
        opacity: 0,
        drawHalo: false,
        lineWidth: MIN_LINE_WIDTH,
        ptsOfConnection: connectionBasePoints.map(cbp => rotatePoint(cbp, angle, center)),
        x,
        y,
      };

      tl.to(pt, { duration: FADE_DURATION, opacity: 1 }, 0)
        .fromTo(pt, { x, y }, { duration: POINT_DURATION, x: finalPoint.x, y: finalPoint.y, ease: 'none' }, 0)
        .to(pt, { duration: FADE_DURATION, opacity: 0 }, POINT_DURATION - FADE_DURATION);
      return pt;
    });
  });

  function formConnections(ptsArrIdx, noSwap) {
    const availableIdxs = makeArr(POINT_COUNT).map((_, i) => i);
    connections.forEach(connection => {
      const randomIdx = availableIdxs.splice(Math.floor(Math.random() * availableIdxs.length), 1)[0];
      const pt = points[ptsArrIdx][randomIdx];

      if (noSwap) {
        // just get ptB populated
        connection.ptB = pt;
        pt.connection = connection;
        connection.unconnectedX = pt.x;
        connection.unconnectedY = pt.y;
        pt.lineWidth = MAX_LINE_WIDTH;
      } else if (!connection.ptA) {
        connection.ptA = pt;
        pt.connection = connection;
        pt.lineWidth = MAX_LINE_WIDTH;
      } else {
        // ptA becomes ptB, and the line swings from ptB's old spot to the new ptA
        connection.unconnectedX = connection.ptB.x;
        connection.unconnectedY = connection.ptB.y;
        connection.ptB.lineWidth = MIN_LINE_WIDTH;
        connection.ptB.drawHalo = false;
        connection.ptB = connection.ptA;
        connection.ptA = pt;
        pt.connection = connection;
        connection.drawUnconnectedLine = true;

        const durIdx = Math.floor(Math.random() * CONNECTION_DURATIONS.length);
        const dur = CONNECTION_DURATIONS[durIdx];
        const connectionPt = pt.ptsOfConnection[durIdx];

        gsap.to(pt, { duration: FADE_DURATION, lineWidth: MAX_LINE_WIDTH, delay: dur });
        gsap.to(connection, {
          duration: dur,
          unconnectedX: connectionPt.x,
          unconnectedY: connectionPt.y,
          ease: 'circ.inOut',
          onComplete: () => {
            connection.drawUnconnectedLine = false;
            connection.ptA.drawHalo = true;
          },
        });
      }
    });
  }

  connections = makeArr(CONNECTION_COUNT).map(() => ({
    ptA: null,
    ptB: null,
    unconnectedX: null,
    unconnectedY: null,
    drawUnconnectedLine: false,
  }));
  formConnections(0);
  formConnections(1, true);

  const rotation = { angle: 0 };
  timelines.push(gsap.fromTo(rotation, { angle: 0 }, { duration: 25, angle: 2 * Math.PI, repeat: -1, ease: 'none' }));

  function drawCircle(x, y, r, noFill = false) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    if (noFill) ctx.stroke();
    else ctx.fill();
  }

  function drawLine(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(rotation.angle);
    ctx.translate(-center.x, -center.y);

    points.forEach(arr => arr.forEach(({ x, y, initialX, initialY, opacity, lineWidth, drawHalo }) => {
      ctx.globalAlpha = opacity;
      ctx.lineWidth = lineWidth;
      drawLine(initialX, initialY, x, y);
      drawCircle(x, y, DOT_RADIUS);
      if (drawHalo) {
        ctx.lineWidth = MIN_LINE_WIDTH;
        drawCircle(x, y, HALO_RADIUS, true);
      }
    }));

    // As on the old site, connections keep the last point's opacity.
    ctx.lineWidth = MIN_LINE_WIDTH;
    connections.forEach(({ ptA, ptB, unconnectedX, unconnectedY, drawUnconnectedLine }) => {
      if (drawUnconnectedLine) drawLine(unconnectedX, unconnectedY, ptB.x, ptB.y);
      else drawLine(ptA.x, ptA.y, ptB.x, ptB.y);
    });

    ctx.restore();
  }

  gsap.ticker.add(draw);
  return () => {
    gsap.ticker.remove(draw);
    timelines.forEach(tl => tl.kill());
    gsap.killTweensOf([...points.flat(), ...connections]);
  };
}
