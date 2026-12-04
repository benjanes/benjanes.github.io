export function rotatePoint(point, angle, center) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const deltaX = point.x - center.x;
  const deltaY = point.y - center.y;
  return {
    x: (cos * deltaX) - (sin * deltaY) + center.x,
    y: (cos * deltaY) + (sin * deltaX) + center.y,
  };
}
