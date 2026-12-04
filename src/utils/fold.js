// The folding transitions between a menu (a 2x2 grid of cards) and a page one
// of its cards opens, as used between home and blog/other, written for any
// slot. Slots are tl, tr, br and bl, in clockwise order; `cells` maps each slot
// to its card's element.
//
// Opening: the menu folds up card by card, clockwise from the opened card's
// slot, each card folding over onto the next, so it ends up in that slot. The
// page then unfolds out of that slot, clockwise. Going back plays both in
// reverse.

import { swingIn, swingOut } from './swing';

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

// Both play their cards as one eased sequence (see utils/swing), like the
// other pages' folds, so a fold and the unfold after it meet without a hitch.
function fold(tl, cells, order, by) {
  const steps = order.map(slot => {
    const { transformOrigin, axis, angle } = hinge(slot, by);
    tl.set(cells[slot], { transformOrigin, backfaceVisibility: 'hidden' });
    return [cells[slot], { [axis]: angle }];
  });
  tl.add(swingOut(steps, { duration: DURATION }));
}

// `delay` leaves time for the page leaving to fold away first.
function unfold(tl, cells, order, by, delay) {
  const steps = order.map(slot => {
    const { transformOrigin, axis, angle } = hinge(slot, by);
    tl.set(cells[slot], { transformOrigin, [axis]: angle, backfaceVisibility: 'hidden' });
    return [cells[slot], { [axis]: 0 }];
  });
  tl.add(swingIn(steps, { duration: DURATION }), `+=${delay}`);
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
