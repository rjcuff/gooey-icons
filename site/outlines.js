// Icons are made of dots, lines and polys. To melt one into another they first have to
// speak the same language, so every shape becomes an outline with 32 points. Then point 1
// moves to point 1, point 2 to point 2, and so on.
//
// An outline is a list of 65 numbers: x, y for each point, then how thick its edge is.

const POINT_COUNT = 32;
const EDGE = POINT_COUNT * 2; // where in the list the edge thickness is

// Directions all the way round, starting at the top and going clockwise.
const DIRECTIONS = Array.from({ length: POINT_COUNT }, (_, i) => {
  const angle = (i / POINT_COUNT) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(angle), Math.sin(angle)];
});

// plan comes from planPoly, and only polys need it.
export function getOutline(kind, numbers, round = 0, plan = null) {
  if (kind === 'poly') return [...walkRoundPoly(numbers, plan), round];
  if (kind === 'line') return [...walkRoundLine(numbers), 0];
  // A dot is a line that ends where it starts.
  const [x, y, radius] = numbers;
  return [...walkRoundLine([x, y, x, y, Math.max(0, radius) * 2]), 0];
}

export function writeOutline(polygon, outline) {
  const points = outline.slice(0, EDGE).map((number) => number.toFixed(2));
  polygon.setAttribute('points', points.join(' '));
  polygon.setAttribute('stroke-width', Math.max(0, outline[EDGE]).toFixed(2));
}

function walkRoundLine([x1, y1, x2, y2, thickness]) {
  const radius = thickness / 2;
  return DIRECTIONS.flatMap(([dx, dy]) => {
    // Points facing the second end sit around it, the others sit around the first.
    const isFacingEnd = dx * (x2 - x1) + dy * (y2 - y1) > 0;
    const [x, y] = isFacingEnd ? [x2, y2] : [x1, y1];
    return [x + dx * radius, y + dy * radius];
  });
}

function walkRoundPoly(numbers, { order, shares }) {
  return order.flatMap((corner, i) => {
    const next = order[(i + 1) % order.length];
    const [x, y] = getCorner(numbers, corner);
    const [nextX, nextY] = getCorner(numbers, next);
    return Array.from({ length: shares[i] }, (_, step) => {
      const progress = step / shares[i];
      return [x + (nextX - x) * progress, y + (nextY - y) * progress];
    }).flat();
  });
}

// Decides once, from the resting shape, how to walk round a poly: which corner comes
// first, which way to go, and how many of the 32 points each edge gets. Every corner gets
// one, so sharp shapes stay sharp, and long edges get the most.
export function planPoly(numbers) {
  const corners = Array.from({ length: numbers.length / 2 }, (_, i) => getCorner(numbers, i));
  const order = orderCorners(corners);

  const lengths = order.map((corner, i) => {
    const next = order[(i + 1) % order.length];
    return getDistance(corners[corner], corners[next]);
  });
  const shares = order.map(() => 1);
  for (let pointsLeft = POINT_COUNT - order.length; pointsLeft > 0; pointsLeft -= 1) {
    const gaps = lengths.map((length, i) => length / shares[i]);
    shares[gaps.indexOf(Math.max(...gaps))] += 1;
  }
  return { order, shares };
}

// Clockwise, starting near the top middle, because dots and lines start there too.
function orderCorners(corners) {
  const middle = corners.reduce((sum, [x]) => sum + x, 0) / corners.length;
  const heights = corners.map(([x, y]) => y + Math.abs(x - middle) * 0.6);

  const order = corners.map((_, i) => i);
  if (!isClockwise(corners)) order.reverse();
  const orderedHeights = order.map((corner) => heights[corner]);
  const first = orderedHeights.indexOf(Math.min(...heights));
  return [...order.slice(first), ...order.slice(0, first)];
}

function isClockwise(corners) {
  const area = corners.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = corners[(i + 1) % corners.length];
    return sum + x * nextY - nextX * y;
  }, 0);
  return area >= 0;
}

function getCorner(numbers, i) {
  return [numbers[i * 2], numbers[i * 2 + 1]];
}

function getDistance([x1, y1], [x2, y2]) {
  return Math.hypot(x2 - x1, y2 - y1);
}

function getMiddle(outline) {
  let x = 0;
  let y = 0;
  for (let i = 0; i < EDGE; i += 2) {
    x += outline[i];
    y += outline[i + 1];
  }
  return [x / POINT_COUNT, y / POINT_COUNT];
}

// The same outline with every point in its middle, so it cannot be seen.
export function shrinkOutline(outline) {
  const middle = getMiddle(outline);
  return outline.map((_, i) => (i === EDGE ? 0 : middle[i % 2]));
}

// The index of the outline closest to this one, or -1 if there are none.
export function findNearest(outline, others) {
  const middle = getMiddle(outline);
  const distances = others.map((other) => getDistance(middle, getMiddle(other)));
  return distances.indexOf(Math.min(...distances));
}

// progress 0 is all from, 1 is all to.
export function blendOutlines(from, to, progress) {
  return to.map((number, i) => from[i] + (number - from[i]) * progress);
}
