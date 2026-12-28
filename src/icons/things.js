// Things, shopping and devices. See index.js for what the numbers mean.

export const cart = {
  name: 'Cart', color: '#ffb30f',
  parts: [
    { line: [7, 14, 16, 14, 8], pull: [3, 9, 13, 12, 8] },
    { line: [16, 14, 21, 38, 8], pull: [13, 12, 21, 37, 8] },
    { poly: [18, 21, 54, 21, 49, 38, 22, 38], pull: [18, 19, 58, 15, 53, 34, 23, 37], round: 6 },
    { dot: [25, 52, 5.8], pull: [21, 54, 6] },
    { dot: [45, 52, 5.8], pull: [51, 53, 6], slow: 1.3 },
  ],
};

export const card = {
  name: 'Card', color: '#8b5cff', mark: '#ffffff',
  parts: [
    { poly: [10, 18, 54, 18, 54, 47, 10, 47], pull: [8, 22, 52, 12, 57, 41, 13, 51], round: 9 },
    { line: [9, 27, 55, 27, 6], pull: [9, 31, 54.5, 20.5, 6], top: true },
    { line: [15, 40, 22, 40, 5.5], pull: [17, 45, 34, 41, 5.5], slow: 1.4, top: true },
  ],
};

export const gift = {
  name: 'Gift', color: '#ff7ac8', mark: '#ffffff',
  parts: [
    { poly: [16, 37, 48, 37, 48, 52, 16, 52], pull: [14, 43, 50, 43, 50, 53, 14, 53], round: 9 },
    { line: [13, 29, 51, 29, 12], pull: [11, 16, 51, 8, 12], slow: 1.2 },
    { line: [17, 38, 17, 32, 7], pull: [16, 46, 15, 20, 5.6], slow: 1.1 },
    { line: [47, 38, 47, 32, 7], pull: [48, 46, 49, 14, 5.6], slow: 1.1 },
    { line: [32, 36, 32, 54, 8.5], pull: [32, 45, 32, 55, 10], top: true },
    { line: [32, 22, 32, 36, 8.5], pull: [31, 6, 33, 16, 8.5], slow: 1.2, top: true },
    { poly: [30, 20, 18, 9, 14, 20], pull: [29, 5, 10, -4, 10, 10], round: 6, slow: 1.5, top: true },
    { poly: [34, 20, 46, 9, 50, 20], pull: [32, 4, 45, -13, 53, -4], round: 6, slow: 1.5, top: true },
  ],
};

export const coffee = {
  name: 'Coffee', color: '#fff4d9',
  parts: [
    { poly: [11, 28, 38, 28, 36, 50, 13, 50], pull: [11, 31, 38, 31, 36, 52, 13, 52], round: 9 },
    { line: [43.1, 26.2, 50.2, 30.3, 6.6], pull: [43.2, 28.7, 50.6, 33, 6.6] },
    { line: [50.2, 30.3, 53, 38, 6.6], pull: [50.6, 33, 53.5, 41, 6.6] },
    { line: [53, 38, 50.2, 45.7, 6.6], pull: [53.5, 41, 50.6, 49, 6.6] },
    { line: [50.2, 45.7, 43.1, 49.8, 6.6], pull: [50.6, 49, 43.2, 53.3, 6.6] },
    { line: [17, 16, 17, 12, 6.5], pull: [15, 19, 18, 8, 7], slow: 1.3 },
    { line: [32, 16, 32, 12, 6.5], pull: [31, 17, 34, 3, 7], slow: 1.7 },
  ],
};

export const crown = {
  name: 'Crown', color: '#ffb30f', mark: '#ff1f57',
  parts: [
    { poly: [13, 48, 11, 23, 23, 34, 32, 17, 41, 34, 53, 23, 51, 48], pull: [15, 50, 7, 17, 23, 35, 32, 9, 41, 35, 57, 17, 49, 50], round: 7 },
    { dot: [11, 20, 4.8], pull: [5, 11, 5], slow: 1.2 },
    { dot: [32, 14, 4.8], pull: [32, 2, 5], slow: 1.4 },
    { dot: [53, 20, 4.8], pull: [59, 11, 5], slow: 1.2 },
    { dot: [32, 41, 5], pull: [32, 42, 6], top: true },
  ],
};

export const rocket = {
  name: 'Rocket', color: '#ffffff', mark: '#2f7bff',
  parts: [
    { line: [32, 21, 32, 38, 20], pull: [32, 15, 32, 32, 20] },
    { poly: [24, 17, 32, 5, 40, 17], pull: [24, 11, 32, -2, 40, 11], round: 5 },
    { poly: [23, 32, 23, 46, 13, 49], pull: [23, 26, 23, 40, 11, 47], round: 6, slow: 1.2 },
    { poly: [41, 32, 41, 46, 51, 49], pull: [41, 26, 41, 40, 53, 47], round: 6, slow: 1.2 },
    { dot: [32, 44, 6], pull: [32, 50, 6.5], slow: 1.4 },
    { dot: [32, 45, 4], pull: [32, 60, 4.5], slow: 1.8 },
    { dot: [32, 25, 5.8], pull: [32, 19, 6.5], top: true },
  ],
};

export const pin = {
  name: 'Pin', color: '#ff4a1c', mark: '#ffffff',
  parts: [
    { dot: [32, 24, 18], pull: [32, 17, 18] },
    { poly: [17, 32, 47, 32, 32, 53], pull: [18, 25, 46, 25, 32, 45], round: 5 },
    { line: [30, 55, 34, 55, 6], pull: [19, 58, 45, 58, 7], slow: 1.2 },
    { dot: [32, 24, 7.5], pull: [32, 17, 8.5], top: true },
  ],
};

export const wifi = {
  name: 'Wifi', color: '#4cc4ff',
  parts: [
    { dot: [32, 51, 6], pull: [32, 54, 6] },
    { line: [19.3, 38.3, 25.1, 34.4, 8], pull: [17.9, 37.3, 24.3, 32.6, 8], slow: 1.3 },
    { line: [25.1, 34.4, 32, 33, 8], pull: [24.3, 32.6, 32, 31, 8], slow: 1.3 },
    { line: [32, 33, 38.9, 34.4, 8], pull: [32, 31, 39.7, 32.6, 8], slow: 1.3 },
    { line: [38.9, 34.4, 44.7, 38.3, 8], pull: [39.7, 32.6, 46.1, 37.3, 8], slow: 1.3 },
    { line: [8, 27, 16.6, 20.7, 8], pull: [4.5, 23.2, 14.2, 15.6, 8], slow: 1.7 },
    { line: [16.6, 20.7, 26.7, 17.4, 8], pull: [14.2, 15.6, 25.8, 11.5, 8], slow: 1.7 },
    { line: [26.7, 17.4, 37.3, 17.4, 8], pull: [25.8, 11.5, 38.2, 11.5, 8], slow: 1.7 },
    { line: [37.3, 17.4, 47.4, 20.7, 8], pull: [38.2, 11.5, 49.8, 15.6, 8], slow: 1.7 },
    { line: [47.4, 20.7, 56, 27, 8], pull: [49.8, 15.6, 59.5, 23.2, 8], slow: 1.7 },
  ],
};

export const battery = {
  name: 'Battery', color: '#19d68f', mark: '#ffffff',
  parts: [
    { poly: [10, 22, 47, 22, 47, 44, 10, 44], pull: [9, 21, 48, 21, 48, 45, 9, 45], round: 10 },
    { line: [56, 30, 56, 36, 7], pull: [58, 29, 58, 37, 7], slow: 1.3 },
    { line: [16, 28, 16, 38, 7], pull: [16, 28, 16, 38, 7], top: true },
    { line: [17, 28, 17, 38, 4], pull: [28.5, 28, 28.5, 38, 7], slow: 1.3, top: true },
    { line: [17, 28, 17, 38, 4], pull: [41, 28, 41, 38, 7], slow: 1.8, top: true },
  ],
};
