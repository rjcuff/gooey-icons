const CENTER = 32; // the middle of the 64 x 64 board, both ways

// How many numbers at the start of each list are x, y pairs. The rest are sizes.
const POINT_NUMBERS = { dot: 2, line: 4, poly: Infinity };

// Moves a shape around the middle of the board and returns its new numbers.
// It turns the numbers, not the drawing, so the dark side of the goo stays at the bottom.
export function turnShape(kind, numbers, degrees) {
  if (degrees === 0) return numbers;

  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return numbers.map((number, i) => {
    if (i >= POINT_NUMBERS[kind]) return number;
    const isX = i % 2 === 0;
    const x = (isX ? number : numbers[i - 1]) - CENTER;
    const y = (isX ? numbers[i + 1] : number) - CENTER;
    return CENTER + (isX ? x * cos - y * sin : x * sin + y * cos);
  });
}
