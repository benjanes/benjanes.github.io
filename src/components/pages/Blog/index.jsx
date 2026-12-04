import { gsap } from 'gsap';
import { Component } from 'react';
import { styles } from './styles.module.scss';

import NavCard from '../../sections/NavCard';
import CardSlot from '../../sections/CardSlot';
import posts from '../../../content/posts/posts.json';

const maxPostIdx = posts.length - 1;

export default class Blog extends Component {
  constructor(props) {
    super(props);

    this.state = {
      posts: posts,
      isAnimating: true,
      offScreen: props.postIdx > 2,
      cardOne: posts[props.postIdx - 2],
      cardTwo: posts[props.postIdx - 1],
      cardThree: posts[props.postIdx],
      onDeck: props.postIdx < maxPostIdx,
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.postIdx !== this.props.postIdx) {
      this.updateCards(this.props.postIdx);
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
      if (this.props.lastPath === '/') {
        tl
          .set(this.$card1, { transformOrigin: '50% 100%', rotationX: 91, backfaceVisibility: 'hidden' })
          .set(this.$card2, { transformOrigin: '0% 50%', rotationY: 91, backfaceVisibility: 'hidden' })
          .set(this.$card3, { transformOrigin: '50% 0%', rotationX: -91, backfaceVisibility: 'hidden' })
          .set(this.$card4, { transformOrigin: '100% 50%', rotationY: -91, backfaceVisibility: 'hidden' })
          .to(this.$card4, { duration: 0.25, rotationY: 0, ease: 'power2.out' }, '+=1')
          .to(this.$card1, { duration: 0.25, rotationX: 0, ease: 'power2.out' })
          .to(this.$card2, { duration: 0.25, rotationY: 0, ease: 'power2.out' })
          .to(this.$card3, { duration: 0.25, rotationX: 0, ease: 'power2.out' });
      } else {
        tl
          .fromTo(this.$card1, { x: '-100%' }, { duration: 0.45, x: '0%' }, 0.55)
          .fromTo(this.$card2, { x: '100%' }, { duration: 0.4, x: '0%' }, 0.45)
          .fromTo(this.$card3, { x: '100%' }, { duration: 0.5, x: '0%' }, 0.6)
          .fromTo(this.$card4, { x: '-100%' }, { duration: 0.4, x: '0%' }, 0.4);
      }
    } else {
      let cards = [this.$card4, this.$card1, this.$card2, this.$card3];
      let delay = this.props.lastPath === '/' ? 0 : 0.45;
      tl
        .set(cards, { x: '-100%', backfaceVisibility: 'hidden' })
        .to(cards, { duration: 0.4, x: '0%', ease: 'power2.inOut', stagger: 0.15 }, delay);
    }
    
    tl.call(next);
  }

  componentDidEnter() {
    this.setState({ isAnimating: false });
  }

  componentWillLeave(next) {
    const tl = gsap.timeline();

    if (this.props.isMediumSize) {
      if (window.location.pathname === '/') {
        tl
          .set(this.$card1, { transformOrigin: '50% 100%', backfaceVisibility: 'hidden' })
          .set(this.$card2, { transformOrigin: '0% 50%', backfaceVisibility: 'hidden' })
          .set(this.$card3, { transformOrigin: '50% 0%', backfaceVisibility: 'hidden' })
          .set(this.$card4, { transformOrigin: '100% 50%', backfaceVisibility: 'hidden' })
          .to(this.$card3, { duration: 0.25, rotationX: -91, ease: 'power2.inOut' })
          .set(this.$card3, { opacity: 0 })
          .to(this.$card2, { duration: 0.25, rotationY: 91, ease: 'power2.inOut' })
          .set(this.$card2, { opacity: 0 })
          .to(this.$card1, { duration: 0.25, rotationX: 91, ease: 'power2.inOut' })
          .set(this.$card1, { opacity: 0 })
          .to(this.$card4, { duration: 0.25, rotationY: -91, ease: 'power2.inOut' })
          .set(this.$card4, { opacity: 0 });
      } else {
        tl
          .fromTo(this.$card1, { x: '0%' }, { duration: 0.45, x: '-100%', ease: 'power2.inOut' }, 0.15)
          .fromTo(this.$card2, { x: '0%' }, { duration: 0.4, x: '100%', ease: 'power2.inOut' }, 0.05)
          .fromTo(this.$card3, { x: '0%' }, { duration: 0.5, x: '100%', ease: 'power2.inOut' }, 0.2)
          .fromTo(this.$card4, { x: '0%' }, { duration: 0.4, x: '-100%', ease: 'power2.inOut' }, 0);
      }
    } else {
      let cards = [this.$card3, this.$card2, this.$card1, this.$card4];
      tl
        .set(cards, { backfaceVisibility: 'hidden' })
        .fromTo(cards, { x: '0%' }, { duration: 0.4, x: '-100%', ease: 'power2.inOut', stagger: 0.15 });
    }

    tl.call(next);
  }

  updateCards(postIdx) {
    const nextState = {
      cardOne: posts[postIdx - 2],
      cardTwo: posts[postIdx - 1],
      cardThree: posts[postIdx],
      isAnimating: true
    };

    nextState.offScreen = postIdx - 2 <= 0 ? false : true;
    nextState.onDeck = postIdx >= maxPostIdx ? false : true;

    this.setState(nextState, () => {
      this.animatingTimer = setTimeout(() => { this.setState({ isAnimating: false }); }, 1000);
    });
  }

  render() {
    return (
      <div className={ `${styles} page-wrapper` }>
        <div
          ref={ card => { this.$card1 = card; } }
          className='card'
        >
          <CardSlot
            isMediumSize={ this.props.isMediumSize }
            type='post'
            current={ this.state.cardThree }
            directionCurrent='LTR'
            directionNext='LTR'
            directionCurrentReverse='RTL'
            directionNextReverse='RTL'
            delayCurrent={ 0.5 }
            delayNext={ 0.75 }
            delayCurrentReverse={ 0 }
            delayNextReverse={ 0.25 }
          />
        </div>
        <div
          ref={ card => { this.$card2 = card; } }
          className='card'
        >
          <CardSlot
            isMediumSize={ this.props.isMediumSize }
            type='post'
            current={ this.state.cardTwo }
            directionCurrent='TTB'
            directionNext='LTR'
            directionCurrentReverse='RTL'
            directionNextReverse='BTT'
            delayCurrent={ 0.25 }
            delayNext={ 0.5 }
            delayCurrentReverse={ 0.25 }
            delayNextReverse={ 0.5 }
          />
        </div>
        <div
          ref={ card => { this.$card4 = card; } }
          className='card'
        >
          <NavCard
            isMediumSize={ this.props.isMediumSize }
            parent='blog'
            homeAtTop={ false }
            includeDirBtns={ true }
            isAnimating={ this.state.isAnimating }
            onDeck={ this.state.onDeck }
            offScreen={ this.state.offScreen }
          />
        </div>
        <div
          ref={ card => { this.$card3 = card; } }
          className='card'
        >
          <CardSlot
            isMediumSize={ this.props.isMediumSize }
            type='post'
            current={ this.state.cardOne }
            directionCurrent='TTB'
            directionNext='TTB'
            directionCurrentReverse='BTT'
            directionNextReverse='BTT'
            delayCurrent={ 0 }
            delayNext={ 0.25 }
            delayCurrentReverse={ 0.5 }
            delayNextReverse={ 0.75 }
          />
        </div>
      </div>
    );
  }
}
