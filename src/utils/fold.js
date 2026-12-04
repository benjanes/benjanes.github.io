// The folding transitions between a menu (a 2x2 grid of cards) and a page one
// of its cards opens, as used between home and blog/other, written for any
// slot. Slots are tl, tr, br and bl, in clockwise order; `cells` maps each slot
// to its card's element.
//
// Opening: the menu folds up card by card, clockwise from the opened card's
// slot, each card folding over onto the next, so it ends up in that slot. The
// page then unfolds out of that slot, clockwise. Going back plays both in
// reverse.

const CLOCKWISE = ['tl', 'tr', 'br', 'bl'];

// The edge each slot shares with each of its neighbours.
const SHARED_EDGE = {
  tl: { tr: 'right', bl: 'bottom' },
  tr: { tl: 'left', br: 'bottom' },
  br: { tr: 'top', bl: 'left' },
  bl: { br: 'right', tl: 'top' },
};

// How a card turns to fold over (or out from) each of its edges.
const HINGES = {
  right: { transformOrigin: '100% 50%', axis: 'rotationY', angle: -91 },
  left: { transformOrigin: '0% 50%', axis: 'rotationY', angle: 91 },
  bottom: { transformOrigin: '50% 100%', axis: 'rotationX', angle: 91 },
  top: { transformOrigin: '50% 0%', axis: 'rotationX', angle: -91 },
};

const DURATION = 0.25; // per card; a whole fold takes four times this

export const neighbour = (slot, by) => CLOCKWISE[(CLOCKWISE.indexOf(slot) + by + 4) % 4];
export const clockwiseFrom = slot => [0, 1, 2, 3].map(i => neighbour(slot, i));
// The hinge on the edge a slot shares with its next (+1) or previous (-1) slot.
const hinge = (slot, by) => HINGES[SHARED_EDGE[slot][neighbour(slot, by)]];

function fold(tl, cells, order, by) {
  for (const slot of order) {
    const { transformOrigin, axis, angle } = hinge(slot, by);
    tl
      .set(cells[slot], { transformOrigin, backfaceVisibility: 'hidden' })
      .to(cells[slot], { duration: DURATION, [axis]: angle, ease: 'power2.inOut' })
      .set(cells[slot], { opacity: 0 });
  }
}

// `delay` leaves time for the page leaving to fold away first.
function unfold(tl, cells, order, by, delay) {
  for (const slot of order) {
    const { transformOrigin, axis, angle } = hinge(slot, by);
    tl.set(cells[slot], { transformOrigin, [axis]: angle, backfaceVisibility: 'hidden' });
  }
  order.forEach((slot, i) => {
    tl.to(cells[slot], { duration: DURATION, [hinge(slot, by).axis]: 0, ease: 'power2.out' }, i === 0 ? `+=${delay}` : undefined);
  });
}

// A menu folds away into the slot of the card that was opened.
export const foldInto = (tl, cells, slot) => fold(tl, cells, clockwiseFrom(slot), 1);

// The page it opened unfolds out of that slot.
export const unfoldFrom = (tl, cells, slot, delay = 4 * DURATION) =>
  unfold(tl, cells, clockwiseFrom(slot), -1, delay);

// Going back, the page folds back into that slot...
export const foldBackInto = (tl, cells, slot) => fold(tl, cells, clockwiseFrom(slot).reverse(), -1);

// ...and the menu unfolds back out of it.
export const unfoldBackFrom = (tl, cells, slot, delay = 4 * DURATION) =>
  unfold(tl, cells, clockwiseFrom(slot).reverse(), 1, delay);
