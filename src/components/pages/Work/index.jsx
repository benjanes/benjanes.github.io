import { gsap } from 'gsap';
import { Component } from 'react';
import { styles } from './styles.module.scss';

import NavCard from '../../sections/NavCard';
import CardSlot from '../../sections/CardSlot';
import work from '../../../content/work/work.json';
import { sectionIdx } from '../../../store';

const maxWorkIdx = work.length - 1;

export default class Work extends Component {
  constructor(props) {
    super(props);

    const workIdx = sectionIdx(props.indices, 'work');
    this.state = {
      isAnimating: true,
      offScreen: workIdx > 2,
      cardOne: work[workIdx - 2],
      cardTwo: work[workIdx - 1],
      cardThree: work[workIdx],
      onDeck: workIdx < maxWorkIdx,
    };
  }

  componentDidUpdate(prevProps) {
    const workIdx = sectionIdx(this.props.indices, 'work');
    if (sectionIdx(prevProps.indices, 'work') !== workIdx) {
      this.updateCards(workIdx);
    }
  }

  componentWillUnmount() {
    clearTimeout(this.animatingTimer);
  }

  componentWillAppear(next) {
    this.setState({ isAnimating: false });
    next();
  }

  componentWillEnter(next) {
    const tl = gsap.timeline();

    if (this.props.isMediumSize) {
      tl
        .set(this.$card1, { transformOrigin: '50% 100%', rotationX: 91, backfaceVisibility: 'hidden' })
        .set(this.$card2, { transformOrigin: '0% 50%', rotationY: 91, backfaceVisibility: 'hidden' })
        .set(this.$card3, { transformOrigin: '50% 0%', rotationX: -91, backfaceVisibility: 'hidden' })
        .set(this.$card4, { transformOrigin: '100% 50%', rotationY: -91, backfaceVisibility: 'hidden' })
        .to(this.$card2, { duration: 0.25, rotationY: 0, ease: 'power2.out' }, '+=1')
        .to(this.$card3, { duration: 0.25, rotationX: 0, ease: 'power2.out' })
        .to(this.$card4, { duration: 0.25, rotationY: 0, ease: 'power2.out' })
        .to(this.$card1, { duration: 0.25, rotationX: 0, ease: 'power2.out' });
    } else {
      let cards = [this.$card2, this.$card1, this.$card4, this.$card3];
      tl
        .set(cards, { x: '-100%', backfaceVisibility: 'hidden' })
        .to(cards, { duration: 0.4, x: '0%', ease: 'power2.inOut', stagger: 0.15 });
    }  

    tl.call(next);
  }

  componentDidEnter() {
    this.setState({ isAnimating: false });
  }

  componentWillLeave(next) {
    const tl = gsap.timeline();

    if (this.props.isMediumSize) {
      tl
        .set(this.$card1, { transformOrigin: '50% 100%', backfaceVisibility: 'hidden' })
        .set(this.$card2, { transformOrigin: '0% 50%', backfaceVisibility: 'hidden' })
        .set(this.$card3, { transformOrigin: '50% 0%', backfaceVisibility: 'hidden' })
        .set(this.$card4, { transformOrigin: '100% 50%', backfaceVisibility: 'hidden' })
        .to(this.$card1, { duration: 0.25, rotationX: 91, ease: 'power2.inOut' })
        .set(this.$card1, { opacity: 0 })
        .to(this.$card4, { duration: 0.25, rotationY: -91, ease: 'power2.inOut' })
        .set(this.$card4, { opacity: 0 })
        .to(this.$card3, { duration: 0.25, rotationX: -91, ease: 'power2.inOut' })
        .set(this.$card3, { opacity: 0 })
        .to(this.$card2, { duration: 0.25, rotationY: 91, ease: 'power2.inOut' })
        .set(this.$card2, { opacity: 0 });
    } else {
      let cards = [this.$card3, this.$card4, this.$card1, this.$card2];
      
      tl
        .set(cards, { backfaceVisibility: 'hidden' })
        .fromTo(cards, { x: '0%' }, { duration: 0.4, x: '-100%', ease: 'power2.inOut', stagger: 0.15 });
    }
        
    tl.call(next);
  }

  updateCards(workIdx) {
    const nextState = {
      cardOne: work[workIdx - 2],
      cardTwo: work[workIdx - 1],
      cardThree: work[workIdx],
      isAnimating: true
    };

    nextState.offScreen = workIdx - 2 <= 0 ? false : true;
    nextState.onDeck = workIdx >= maxWorkIdx ? false : true;

    this.setState(nextState, () => {
      this.animatingTimer = setTimeout(() => { this.setState({ isAnimating: false }); }, 1000);
    });
  }

  // The cards read from the top left, down, then across: the first entry
  // shown sits top left. Stepping forward, each card moves on toward the top
  // left, the next entry coming in at the bottom right.
  render() {
    return (
      <div className={ `${styles} page-wrapper` }>
        <div
          ref={ card => { this.$card1 = card; } }
          className='card'
        >
          <CardSlot
            type='project'
            current={ this.state.cardOne }
            directionCurrent='BTT'
            directionNext='BTT'
            directionCurrentReverse='TTB'
            directionNextReverse='TTB'
            delayCurrent={ 0 }
            delayNext={ 0.25 }
            delayCurrentReverse={ 0.5 }
            delayNextReverse={ 0.75 }
            stackUp={ true }
            isMediumSize={ this.props.isMediumSize }
          />
        </div>
        <div
          ref={ card => { this.$card2 = card; } }
          className='card'
        >
          <NavCard
            parent='work'
            homeAtTop={ true }
            includeDirBtns={ true }
            isAnimating={ this.state.isAnimating }
            onDeck={ this.state.onDeck }
            offScreen={ this.state.offScreen }
            isMediumSize={ this.props.isMediumSize }
          />
        </div>
        <div
          ref={ card => { this.$card4 = card; } }
          className='card'
        >
          <CardSlot
            type='project'
            current={ this.state.cardTwo }
            directionCurrent='BTT'
            directionNext='RTL'
            directionCurrentReverse='LTR'
            directionNextReverse='TTB'
            delayCurrent={ 0.25 }
            delayNext={ 0.5 }
            delayCurrentReverse={ 0.25 }
            delayNextReverse={ 0.5 }
            stackUp={ true }
            isMediumSize={ this.props.isMediumSize }
          />
        </div>
        <div
          ref={ card => { this.$card3 = card; } }
          className='card'
        >
          <CardSlot
            type='project'
            current={ this.state.cardThree }
            directionCurrent='RTL'
            directionNext='RTL'
            directionCurrentReverse='LTR'
            directionNextReverse='LTR'
            delayCurrent={ 0.5 }
            delayNext={ 0.75 }
            delayCurrentReverse={ 0 }
            delayNextReverse={ 0.25 }
            stackUp={ true }
            isMediumSize={ this.props.isMediumSize }
          />
        </div>
      </div>
    );
  }
}
