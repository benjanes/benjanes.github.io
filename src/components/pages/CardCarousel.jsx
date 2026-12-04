import { gsap } from 'gsap';
import { Component } from 'react';

import NavCard from '../sections/NavCard';
import CardSlot from '../sections/CardSlot';
import { cardPath } from '../sections/ContentCard';
import { sectionIdx } from '../../store';
import { clockwiseFrom, foldBackInto, foldInto, unfoldBackFrom, unfoldFrom } from '../../utils/fold';

// Carousels opened from a card of another carousel, by path; routes.js fills
// this in from the routes whose page sets static parentCarousel.
export const subCarousels = new Map();

const GRID = ['tl', 'tr', 'bl', 'br']; // the order cells sit in the page

// Which way a card slides to get from one slot to the next.
const DIRECTION = {
  tl: { tr: 'LTR', bl: 'TTB' },
  tr: { br: 'TTB', tl: 'RTL' },
  br: { bl: 'RTL', tr: 'BTT' },
  bl: { tl: 'BTT', br: 'LTR' },
};
const OPPOSITE = { LTR: 'RTL', RTL: 'LTR', TTB: 'BTT', BTT: 'TTB' };

// How the three card slots, chain[0] (newest) to chain[2], swap their cards
// when the carousel steps: each card moves on along the chain, the newest
// coming in where the chain starts and the oldest leaving where it ends.
function slotMotion(chain, i) {
  const into = i === 0 ? DIRECTION[chain[0]][chain[1]] : DIRECTION[chain[i - 1]][chain[i]];
  const onward = i === 2 ? DIRECTION[chain[1]][chain[2]] : DIRECTION[chain[i]][chain[i + 1]];
  return {
    directionCurrent: onward,
    directionNext: into,
    directionCurrentReverse: OPPOSITE[into],
    directionNextReverse: OPPOSITE[onward],
    delayCurrent: (2 - i) * 0.25,
    delayNext: (2 - i) * 0.25 + 0.25,
    delayCurrentReverse: i * 0.25,
    delayNextReverse: i * 0.25 + 0.25,
  };
}

// A nav card (title and controls) and three cards, in a 2x2 grid. The nav card
// sits where the card that opened the carousel was: lower left for blog and
// other, as on the home menu, and wherever its card was for a carousel opened
// from another one's card. The three cards follow it clockwise, newest first.
//
// A section subclasses this and sets:
//   static items    the cards, in order
//   static parent   the section's name: its key in the store's indices, and
//                   the nav card's title unless it sets static title
//   static type     the ContentCard type of its cards
//   static styles   the section's style module class
// A carousel opened from another one's card (like other/running) also sets
//   static parentCarousel  the carousel it is opened from
//   static homeTo          that carousel's path, for its up button
//   static homeIcon        the up button's icon
// Moving between a carousel and home, or a carousel and one opened from its
// card, folds through that card's slot (see utils/fold).
export default class CardCarousel extends Component {
  static homeTo = '/';
  static homeIcon = 'fa-house';
  static homeSlot = 'bl'; // where blog/other sit on the home menu
  static parentCarousel = null;

  // Where the nav card of this carousel, at `pathname`, sits.
  static navSlot(indices, pathname) {
    if (!this.parentCarousel) return this.homeSlot;
    return this.parentCarousel.slotOf(indices, pathname, this.homeTo) ?? this.homeSlot;
  }

  // The slot this carousel, at `ownPath`, shows the card linking to
  // `pathname` in, if it is showing it.
  static slotOf(indices, pathname, ownPath) {
    const idx = sectionIdx(indices, this.parent);
    const k = this.items.findIndex(item => cardPath(this.type, item) === pathname);
    const chain = clockwiseFrom(this.navSlot(indices, ownPath)).slice(1);
    return k >= 0 ? chain[idx - k] ?? null : null;
  }

  constructor(props) {
    super(props);

    const { items } = this.constructor;
    const idx = this.idx;
    // Fixed for the page's life: the carousel it was opened from can't step
    // while this one is showing.
    this.navSlot = this.constructor.navSlot(props.indices, props.pathname);
    this.cells = {};
    this.state = {
      isAnimating: true,
      offScreen: idx > 2,
      cardOne: items[idx - 2],
      cardTwo: items[idx - 1],
      cardThree: items[idx],
      onDeck: idx < this.maxIdx,
    };
  }

  get idx() {
    return sectionIdx(this.props.indices, this.constructor.parent);
  }

  get maxIdx() {
    return this.constructor.items.length - 1;
  }

  componentDidUpdate(prevProps) {
    if (sectionIdx(prevProps.indices, this.constructor.parent) !== this.idx) {
      this.updateCards(this.idx);
    }
  }

  componentWillUnmount() {
    clearTimeout(this.animatingTimer);
  }

  componentWillAppear(next) {
    this.setState({ isAnimating: false });
    next();
  }

  // Whether moving between this page and `path` folds, and if so through which
  // slot, and whether `path` is above this page (home, or the carousel this
  // one was opened from) or below it (a carousel one of its cards opens).
  foldWith(path) {
    const C = this.constructor;
    if (path === C.homeTo) {
      return { slot: this.navSlot, above: true };
    }
    if (subCarousels.get(path)?.parentCarousel === C) {
      const slot = C.slotOf(this.props.indices, path, this.props.pathname);
      return slot ? { slot, above: false } : null;
    }
    return null;
  }

  // The nav card's slot, then the card slots in order.
  get stackOrder() {
    return clockwiseFrom(this.navSlot).map(slot => this.cells[slot]);
  }

  componentWillEnter(next) {
    const tl = gsap.timeline();
    const folding = this.props.isMediumSize && this.foldWith(this.props.lastPath);
    const { tl: c1, tr: c2, br: c3, bl: c4 } = this.cells;

    if (folding) {
      (folding.above ? unfoldFrom : unfoldBackFrom)(tl, this.cells, folding.slot);
    } else if (this.props.isMediumSize) {
      tl
        .fromTo(c1, { x: '-100%' }, { duration: 0.45, x: '0%' }, 0.55)
        .fromTo(c2, { x: '100%' }, { duration: 0.4, x: '0%' }, 0.45)
        .fromTo(c3, { x: '100%' }, { duration: 0.5, x: '0%' }, 0.6)
        .fromTo(c4, { x: '-100%' }, { duration: 0.4, x: '0%' }, 0.4);
    } else {
      let delay = this.props.lastPath === '/' ? 0 : 0.45;
      tl
        .set(this.stackOrder, { x: '-100%', backfaceVisibility: 'hidden' })
        .to(this.stackOrder, { duration: 0.4, x: '0%', ease: 'power2.inOut', stagger: 0.15 }, delay);
    }

    tl.call(next);
  }

  componentDidEnter() {
    this.setState({ isAnimating: false });
  }

  componentWillLeave(next) {
    const tl = gsap.timeline();
    const folding = this.props.isMediumSize && this.foldWith(window.location.pathname);
    const { tl: c1, tr: c2, br: c3, bl: c4 } = this.cells;

    if (folding) {
      (folding.above ? foldBackInto : foldInto)(tl, this.cells, folding.slot);
    } else if (this.props.isMediumSize) {
      tl
        .fromTo(c1, { x: '0%' }, { duration: 0.45, x: '-100%', ease: 'power2.inOut' }, 0.15)
        .fromTo(c2, { x: '0%' }, { duration: 0.4, x: '100%', ease: 'power2.inOut' }, 0.05)
        .fromTo(c3, { x: '0%' }, { duration: 0.5, x: '100%', ease: 'power2.inOut' }, 0.2)
        .fromTo(c4, { x: '0%' }, { duration: 0.4, x: '-100%', ease: 'power2.inOut' }, 0);
    } else {
      const cards = [...this.stackOrder].reverse();
      tl
        .set(cards, { backfaceVisibility: 'hidden' })
        .fromTo(cards, { x: '0%' }, { duration: 0.4, x: '-100%', ease: 'power2.inOut', stagger: 0.15 });
    }

    tl.call(next);
  }

  updateCards(idx) {
    const { items } = this.constructor;
    const nextState = {
      cardOne: items[idx - 2],
      cardTwo: items[idx - 1],
      cardThree: items[idx],
      isAnimating: true
    };

    nextState.offScreen = idx - 2 > 0;
    nextState.onDeck = idx < this.maxIdx;

    this.setState(nextState, () => {
      this.animatingTimer = setTimeout(() => { this.setState({ isAnimating: false }); }, 1000);
    });
  }

  renderCell(slot) {
    const { parent, title, homeTo, homeIcon, type } = this.constructor;
    const order = clockwiseFrom(this.navSlot);

    if (slot === this.navSlot) {
      return (
        <NavCard
          isMediumSize={ this.props.isMediumSize }
          parent={ parent }
          title={ title }
          homeTo={ homeTo }
          homeIcon={ homeIcon }
          // The title sits on the grid's outer edge.
          homeAtTop={ slot[0] === 't' }
          // A carousel whose items all fit its three cards has nowhere to step.
          includeDirBtns={ this.constructor.items.length > 3 }
          isAnimating={ this.state.isAnimating }
          onDeck={ this.state.onDeck }
          offScreen={ this.state.offScreen }
        />
      );
    }

    const chain = order.slice(1);
    const i = chain.indexOf(slot);
    const { cardThree, cardTwo, cardOne } = this.state;
    return (
      <CardSlot
        isMediumSize={ this.props.isMediumSize }
        type={ type }
        current={ [cardThree, cardTwo, cardOne][i] }
        { ...slotMotion(chain, i) }
      />
    );
  }

  render() {
    const order = clockwiseFrom(this.navSlot);
    return (
      <div className={ `${this.constructor.styles} page-wrapper dim-group` }>
        { GRID.map(slot => (
          <div
            key={ slot }
            ref={ el => { this.cells[slot] = el; } }
            className={ `card ${ slot === this.navSlot ? 'nav-cell' : 'dim-item' }` }
            // On small screens the cells stack: nav card first, then newest.
            style={{ '--stack-order': order.indexOf(slot) }}
          >
            { this.renderCell(slot) }
          </div>
        )) }
      </div>
    );
  }
}
