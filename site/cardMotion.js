const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const LEAVE_TIME = 100; // ms
const ENTER_TIME = 240;
const COLUMN_DELAY = 40; // the right column comes a touch later
const ROW_DELAY = 30;
const MAX_ROWS = 4; // rows further down do not wait any longer
const LEAVE_SHIFT = 12; // px
const ENTER_SHIFT = 36;
const ENTER_SHIFT_PHONE = 20;

// The cards of one tab leave, and those of the other come in. side is 1 when they come from
// the right, -1 from the left, and 0 for only a fade.
// Every move starts from where the card is right now, so you can change your mind halfway.
export function leave(section, side) {
  const moves = getVisibleCards(section).map((card) => (
    move(card, getPose(card), { opacity: 0, transform: `translateX(${-side * LEAVE_SHIFT}px)` }, {
      duration: LEAVE_TIME,
      easing: 'linear', // ease-out would leave the page dark for longer
      fill: 'forwards', // stay away until the other tab is there
    })
  ));
  return Promise.allSettled(moves.map((animation) => animation.finished));
}

export function enter(section, side) {
  const cards = getVisibleCards(section);
  if (cards.length === 0) return;
  const [first] = cards;
  const isPhone = cards.every((card) => card.offsetLeft === first.offsetLeft);
  const shift = side * (isPhone ? ENTER_SHIFT_PHONE : ENTER_SHIFT);

  for (const card of cards) {
    const row = Math.round((card.offsetTop - first.offsetTop) / first.offsetHeight);
    const isRight = card.offsetLeft > first.offsetLeft;
    move(card, { opacity: 0, transform: `translateX(${shift}px)` }, REST, {
      duration: ENTER_TIME,
      delay: side && Math.min(row, MAX_ROWS - 1) * ROW_DELAY + (isRight ? COLUMN_DELAY : 0),
      fill: 'backwards',
    });
  }
}

// For cards that were leaving, but may stay after all.
export function comeBack(section) {
  for (const card of getCards(section)) {
    if (card.getAnimations().length > 0) move(card, getPose(card), REST, { duration: LEAVE_TIME });
  }
}

export function stopMoving(section) {
  for (const card of getCards(section)) stopCard(card);
}

const REST = { opacity: 1, transform: 'none' };

function move(card, from, to, timing) {
  stopCard(card);
  return card.animate([from, to], { easing: EASE_OUT, ...timing });
}

function stopCard(card) {
  for (const animation of card.getAnimations()) animation.cancel();
}

function getPose(card) {
  const { opacity, transform } = getComputedStyle(card);
  return { opacity, transform };
}

function getCards(section) {
  return [...section.querySelectorAll('.card')];
}

function getVisibleCards(section) {
  return getCards(section).filter((card) => {
    const { top, bottom } = card.getBoundingClientRect();
    return bottom > 0 && top < innerHeight;
  });
}
