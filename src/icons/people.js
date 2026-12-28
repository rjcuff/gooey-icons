// Talking to people, and things people do. See index.js for what the numbers mean.

export const heart = {
  name: 'Heart',
  color: '#ff1f57',
  parts: [
    { poly: [7.6, 29, 14, 41, 31, 57, 33, 57, 33, 20, 20, 20],  pull: [0, 28, 5, 39, 18, 53, 23, 50, 21, 24, 12, 20] },
    { poly: [56.4, 29, 50, 41, 33, 57, 31, 57, 31, 20, 44, 20], pull: [64, 28, 59, 39, 46, 53, 41, 50, 43, 24, 52, 20] },
    { dot: [20, 23, 13.5],                                      pull: [12, 22, 12] },
    { dot: [44, 23, 13.5],                                      pull: [52, 22, 12] },
    { dot: [32, 30, 5],                                         pull: [32, 30, 0],                                      slow: 1.3 },
    { dot: [32, 44, 5],                                         pull: [32, 44, 0],                                      slow: 1.6 },
  ],
};

export const bell = {
  name: 'Bell',
  color: '#ffb30f',
  swing: 420,
  parts: [
    { line: [32, 24, 32, 36, 29], pull: [32, 19, 32, 30, 26] },
    { line: [14, 44, 50, 44, 10], pull: [11, 40, 53, 40, 9] },
    { dot: [32, 10, 4.5],         pull: [32, 0, 4.5],         slow: 1.2 },
    { dot: [32, 51, 6.5],         pull: [32, 61, 6.5],        slow: 1.5 },
  ],
};

export const chat = {
  name: 'Chat',
  color: '#2f7bff',
  mark: '#ffffff',
  parts: [
    { line: [22, 27, 34, 27, 36], pull: [17, 22, 34, 22, 32] },
    { dot: [42, 27, 18],          pull: [51, 48, 11],         slow: 1.25 },
    { line: [19, 40, 13, 54, 9],  pull: [12, 34, 5, 50, 8],   slow: 1.4 },
    { dot: [20, 27, 3.6],         pull: [15, 18, 3.6],                    top: true },
    { dot: [32, 27, 3.6],         pull: [26, 18, 3.6],        slow: 1.3,  top: true },
    { dot: [44, 27, 3.6],         pull: [37, 18, 3.6],        slow: 1.6,  top: true },
  ],
};

export const share = {
  name: 'Share',
  color: '#8b5cff',
  parts: [
    { dot: [16, 32, 11],           pull: [9, 32, 11.5] },
    { dot: [47, 14, 10],           pull: [54, 8, 10.5],       slow: 1.15 },
    { dot: [47, 50, 10],           pull: [54, 56, 10.5],      slow: 1.35 },
    { line: [16, 32, 32, 23, 7.5], pull: [9, 32, 16, 28, 7] },
    { line: [47, 14, 31, 23, 7.5], pull: [54, 8, 46, 12, 7],  slow: 1.15 },
    { line: [16, 32, 32, 41, 7.5], pull: [9, 32, 16, 36, 7] },
    { line: [47, 50, 31, 41, 7.5], pull: [54, 56, 46, 52, 7], slow: 1.35 },
  ],
};

export const user = {
  name: 'User', color: '#2f7bff',
  parts: [
    { dot: [32, 20, 13], pull: [32, 14, 13.5] },
    { poly: [16, 54, 18, 45, 26, 41, 38, 41, 46, 45, 48, 54], pull: [12, 55, 14, 46, 24, 42, 40, 42, 50, 46, 52, 55], round: 8, slow: 1.3 },
  ],
};

export const mail = {
  name: 'Mail', color: '#4cc4ff', mark: '#ffffff',
  parts: [
    { poly: [11, 18, 53, 18, 53, 49, 11, 49], pull: [11, 24, 53, 24, 53, 52, 11, 52], round: 10 },
    { poly: [12, 18, 32, 18, 52, 18], pull: [13, 23, 32, 5, 51, 23], round: 8, slow: 1.25 },
    { line: [14, 21, 32, 35, 5], pull: [14, 26, 32, 38, 5], top: true },
    { line: [50, 21, 32, 35, 5], pull: [50, 26, 32, 38, 5], top: true },
  ],
};

export const phone = {
  name: 'Phone', color: '#19d68f', swing: 500,
  parts: [
    { line: [17, 14, 22, 22, 13], pull: [22, 8, 26, 16, 13], slow: 1.2 },
    { line: [42, 42, 50, 47, 13], pull: [47, 38, 55, 42, 13], slow: 1.4 },
    { line: [16, 18, 20, 32, 10], pull: [20, 14, 20, 30, 10] },
    { line: [20, 32, 32, 44, 10], pull: [20, 30, 33, 43, 10] },
    { line: [32, 44, 46, 48, 10], pull: [33, 43, 50, 44, 10] },
  ],
};

export const send = {
  name: 'Send', color: '#4cc4ff', mark: '#ffffff',
  parts: [
    { poly: [10, 30, 53, 11, 38, 53, 29, 37], pull: [17, 24, 60, 3, 44, 47, 36, 31], round: 7 },
    { line: [29, 36, 41, 23, 4.6], pull: [36, 30, 48, 16, 4.6], top: true },
    { dot: [23, 41, 4], pull: [18, 46, 5.5], slow: 1.5 },
    { dot: [25, 39, 3], pull: [9, 55, 4], slow: 1.9 },
  ],
};

export const like = {
  name: 'Like', color: '#2f7bff', swing: -260,
  parts: [
    { line: [13, 34, 13, 49, 11], pull: [11, 36, 11, 51, 11] },
    { poly: [26, 32, 50, 32, 47, 51, 26, 51], pull: [25, 32, 51, 32, 48, 52, 25, 52], round: 10 },
    { line: [29, 34, 36, 14, 12], pull: [29, 32, 34, 5, 12], slow: 1.25 },
  ],
};

export const smile = {
  name: 'Smile', color: '#ffd21a', mark: '#3a2a00',
  parts: [
    { dot: [32, 32, 25], pull: [32, 32, 26] },
    { line: [23, 24, 23, 27, 6.5], pull: [22, 19, 22, 24, 6.5], top: true },
    { line: [41, 24, 41, 27, 6.5], pull: [38, 22, 46, 22, 5.5], top: true },
    { line: [42.9, 37.1, 39.6, 41.3, 5.5], pull: [44.7, 36.7, 41.5, 42.9, 6.5], top: true },
    { line: [39.6, 41.3, 34.7, 43.7, 5.5], pull: [41.5, 42.9, 35.5, 46.5, 6.5], top: true },
    { line: [34.7, 43.7, 29.3, 43.7, 5.5], pull: [35.5, 46.5, 28.5, 46.5, 6.5], top: true },
    { line: [29.3, 43.7, 24.4, 41.3, 5.5], pull: [28.5, 46.5, 22.5, 42.9, 6.5], top: true },
    { line: [24.4, 41.3, 21.1, 37.1, 5.5], pull: [22.5, 42.9, 19.3, 36.7, 6.5], top: true },
  ],
};

export const star = {
  name: 'Star', color: '#ffd21a', turn: 72,
  parts: [
    { poly: [32, 10, 39.1, 24.3, 54.8, 26.6, 43.4, 37.7, 46.1, 53.4, 32, 46, 17.9, 53.4, 20.6, 37.7, 9.2, 26.6, 24.9, 24.3], pull: [32, 6, 38.5, 25.1, 58.6, 25.3, 42.5, 37.4, 48.5, 56.7, 32, 45, 15.5, 56.7, 21.5, 37.4, 5.4, 25.3, 25.5, 25.1], round: 7 },
  ],
};

export const bookmark = {
  name: 'Bookmark', color: '#4cc4ff',
  parts: [
    { poly: [18, 12, 46, 12, 46, 54, 32, 43, 18, 54], pull: [18, 7, 46, 7, 48, 59, 32, 38, 16, 59], round: 8 },
  ],
};

export const calendar = {
  name: 'Calendar', color: '#ffffff', mark: '#ff1f57',
  parts: [
    { poly: [13, 16, 51, 16, 51, 52, 13, 52], pull: [13, 18, 51, 18, 51, 53, 13, 53], round: 10 },
    { line: [21, 14, 21, 9, 7.5], pull: [21, 14, 21, 3, 7.5] },
    { line: [43, 14, 43, 9, 7.5], pull: [43, 14, 43, 3, 7.5], slow: 1.4 },
    { line: [15, 21, 49, 21, 8], pull: [15, 22, 49, 22, 8], top: true },
    { dot: [22, 35, 3.8], pull: [24, 39, 0], top: true },
    { line: [32, 35, 32, 35, 7.6], pull: [23, 38, 30, 45, 6.5], top: true },
    { dot: [42, 35, 3.8], pull: [40, 35, 0], top: true },
    { dot: [22, 46, 3.8], pull: [28, 44, 0], top: true },
    { line: [32, 46, 32, 46, 7.6], pull: [30, 45, 42, 32, 6.5], slow: 1.3, top: true },
  ],
};

export const clock = {
  name: 'Clock', color: '#ffd21a', mark: '#3a2a00',
  parts: [
    { dot: [32, 32, 25], pull: [32, 32, 26] },
    { line: [32, 32, 32, 18, 5.5], pull: [32, 32, 46, 32, 5.5], slow: 1.2, top: true },
    { line: [32, 32, 42, 37, 5.5], pull: [32, 32, 32, 21, 5.5], top: true },
  ],
};
