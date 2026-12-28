// Weather and nature. See index.js for what the numbers mean.

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

// While the sun plays, each ray moves out and turns 32 degrees.
function createRay(angle, index) {
  return {
    line: [...pointOnCircle(17, angle), ...pointOnCircle(23.5, angle), 9.5],
    pull: [...pointOnCircle(27, angle + 32), ...pointOnCircle(30, angle + 32), 8.5],
    slow: 1 + (index % 3) * 0.2,
  };
}

// The [x, y] of a point on a circle around the middle of the board.
function pointOnCircle(radius, degrees) {
  const angle = (degrees * Math.PI) / 180;
  return [32 + Math.cos(angle) * radius, 32 + Math.sin(angle) * radius];
}

export const sun = {
  name: 'Sun',
  color: '#ffd21a',
  parts: [
    { dot: [32, 32, 16.5], pull: [32, 32, 13] },
    ...RAY_ANGLES.map(createRay),
  ],
};

export const cloud = {
  name: 'Cloud',
  color: '#ffffff',
  parts: [
    { dot: [18, 38, 12.5],        pull: [9, 32, 11.5],        slow: 1.2 },
    { dot: [33, 27, 17],          pull: [32, 17, 15.5] },
    { dot: [48, 38, 11.5],        pull: [56, 32, 10.5],       slow: 1.35 },
    { line: [18, 43, 48, 43, 15], pull: [27, 34, 39, 34, 12] },
    { dot: [20, 42, 4],           pull: [16, 57, 5],          slow: 1.3 },
    { dot: [33, 42, 4],           pull: [32, 62, 5.5],        slow: 1.7 },
    { dot: [46, 42, 4],           pull: [48, 57, 5],          slow: 1.5 },
  ],
};

export const bolt = {
  name: 'Bolt', color: '#ffd21a',
  parts: [
    { poly: [36, 8, 15, 35, 29, 35, 27, 56, 49, 28, 35, 28], pull: [44, 1, 11, 38, 30, 36, 20, 63, 53, 25, 34, 27], round: 6 },
  ],
};

export const fire = {
  name: 'Fire', color: '#ff4a1c', mark: '#ffd21a',
  parts: [
    { dot: [32, 40, 18], pull: [32, 41, 18] },
    { poly: [17, 34, 27, 9, 38, 24, 47, 34], pull: [16, 36, 37, 1, 42, 22, 48, 36], round: 5 },
    { poly: [40, 36, 47, 21, 50, 40], pull: [40, 36, 53, 13, 50, 40], round: 5, slow: 1.3 },
    { dot: [32, 47, 8], pull: [32, 47, 8.5], top: true },
    { poly: [27, 43, 32, 33, 37, 43], pull: [26, 43, 34, 26, 38, 43], round: 4, slow: 1.3, top: true },
  ],
};

export const moon = {
  name: 'Moon', color: '#ffd21a',
  parts: [
    { poly: [38, 10, 22, 13, 12, 25, 12, 39, 22, 51, 36, 54, 48, 47, 53, 39, 42, 40, 32, 34, 29, 24], pull: [32, 8, 17, 13, 8, 26, 9, 41, 20, 53, 35, 56, 47, 50, 52, 42, 40, 42, 29, 35, 25, 24], round: 5 },
    { dot: [22, 28, 3], pull: [46, 12, 5.5], slow: 1.3 },
    { dot: [26, 38, 3], pull: [54, 27, 5], slow: 1.7 },
  ],
};

export const water = {
  name: 'Water', color: '#2f7bff', mark: '#bcd8ff',
  parts: [
    { dot: [32, 38, 18], pull: [32, 34, 15.5] },
    { poly: [17, 31, 32, 9, 47, 31], pull: [19, 28, 32, 1, 45, 28], round: 5 },
    { dot: [32, 48, 7], pull: [32, 59, 6], slow: 1.4 },
    { line: [30.3, 47.8, 26.3, 46.2, 5], pull: [30.5, 42.4, 27.1, 41, 5], top: true },
    { line: [26.3, 46.2, 23.3, 43, 5], pull: [27.1, 41, 24.6, 38.3, 5], top: true },
    { line: [23.3, 43, 22, 38.9, 5], pull: [24.6, 38.3, 23.5, 34.7, 5], top: true },
  ],
};

export const flower = {
  name: 'Flower', color: '#ff7ac8', mark: '#ffd21a', turn: 60,
  parts: [
    { dot: [32, 32, 12], pull: [32, 32, 12] },
    { dot: [45.9, 40, 9.5], pull: [48.9, 41.8, 9.5] },
    { dot: [32, 48, 9.5], pull: [32, 51.5, 9.5], slow: 1.2 },
    { dot: [18.1, 40, 9.5], pull: [15.1, 41.8, 9.5] },
    { dot: [18.1, 24, 9.5], pull: [15.1, 22.3, 9.5], slow: 1.2 },
    { dot: [32, 16, 9.5], pull: [32, 12.5, 9.5] },
    { dot: [45.9, 24, 9.5], pull: [48.9, 22.2, 9.5], slow: 1.2 },
    { dot: [32, 32, 7.5], pull: [32, 32, 9], top: true },
  ],
};
