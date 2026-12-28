// The icons for the site's own buttons. Same format as src/icons/.
// Shapes with top: true use the mark color. Here it matches the button behind the icon,
// so the shape looks like a hole.

export const GITHUB_ICON = {
  name: 'GitHub',
  color: '#ffffff',
  mark: 'var(--button)',
  parts: [
    { dot: [32, 32, 27],              pull: [32, 32, 28.5] },
    { line: [24.5, 30, 39.5, 30, 18], pull: [24.5, 28, 39.5, 28, 18],            top: true },
    { line: [20.5, 19.5, 22, 27, 6],  pull: [18.5, 13.5, 22, 25, 6],             top: true },
    { line: [43.5, 19.5, 42, 27, 6],  pull: [45.5, 13.5, 42, 25, 6],  slow: 1.4, top: true },
    { line: [32, 42, 32, 60, 13],     pull: [32, 41, 32, 60, 13],                top: true },
    { line: [15, 42.5, 20, 49, 5],    pull: [11, 36, 17, 47, 5],      slow: 1.8, top: true },
    { line: [20, 49, 29, 49, 5],      pull: [17, 47, 29, 50, 5],      slow: 1.4, top: true },
  ],
};

// Two squares. After a copy they become one square with a check on it.
export const COPY_ICON = {
  name: 'Copy',
  onName: 'Copied',
  color: '#8b5cff',
  mark: '#d9ccff',
  parts: [
    {
      poly: [12, 12, 38, 12, 38, 38, 12, 38],
      round: 11,
      pull: [7, 7, 33, 7, 33, 33, 7, 33],
      on: [12, 12, 52, 12, 52, 52, 12, 52],
    },
    {
      poly: [27, 40, 27, 27, 40, 27, 53, 27, 53, 40, 53, 53, 27, 53],
      round: 11,
      pull: [31, 44, 31, 31, 44, 31, 57, 31, 57, 44, 57, 57, 31, 57],
      on: [18, 33, 18, 33, 28, 42, 46, 23, 46, 23, 28, 42, 28, 42],
      slow: 1.2,
      top: true,
    },
  ],
};

export const CLOSE_ICON = {
  name: 'Close',
  color: '#ffffff',
  parts: [
    { line: [32, 32, 16, 16, 9.5], pull: [22, 22, 12, 12, 9.5] },
    { line: [32, 32, 48, 16, 9.5], pull: [42, 22, 52, 12, 9.5], slow: 1.15 },
    { line: [32, 32, 48, 48, 9.5], pull: [42, 42, 52, 52, 9.5], slow: 1.3 },
    { line: [32, 32, 16, 48, 9.5], pull: [22, 42, 12, 52, 9.5], slow: 1.45 },
  ],
};

export const SEARCH_ICON = {
  name: 'Search',
  color: '#8b5cff',
  mark: '#e4d9ff',
  parts: [
    { line: [40, 40, 54, 54, 10.5], pull: [40, 40, 58, 58, 10.5], slow: 1.4 },
    { dot: [27, 27, 20], pull: [24, 24, 23] },
    { dot: [27, 27, 11.5], pull: [24, 24, 15], top: true },
  ],
};

export const PLAY_ICON = {
  name: 'Play',
  color: '#ff3b2f',
  parts: [
    { poly: [21, 15, 49, 32, 21, 49], pull: [14, 11, 58, 32, 14, 53], round: 9 },
  ],
};

export const PREVIOUS_ICON = {
  name: 'Previous',
  color: '#ffffff',
  parts: [
    { line: [40, 14, 22, 32, 10], pull: [42, 10, 12, 32, 10] },
    { line: [22, 32, 40, 50, 10], pull: [12, 32, 42, 54, 10], slow: 1.2 },
  ],
};

export const NEXT_ICON = {
  name: 'Next',
  color: '#ffffff',
  parts: [
    { line: [24, 14, 42, 32, 10], pull: [22, 10, 52, 32, 10] },
    { line: [42, 32, 24, 50, 10], pull: [52, 32, 22, 54, 10], slow: 1.2 },
  ],
};
