import { gsap } from 'gsap';
import { Component } from 'react';
import { styles } from './styles.module.scss';
import MenuItem from '../../sections/MenuItem';

export default class Home extends Component {
  componentWillEnter(next) {
    const lastPath = this.props.lastPath;
    const tl = gsap.timeline();

    if (this.props.isMediumSize) {
      tl
        .set(this.$card1, { transformOrigin: '100% 50%', rotationY: -91, backfaceVisibility: 'hidden' })
        .set(this.$card2, { transformOrigin: '50% 100%', rotationX: 91, backfaceVisibility: 'hidden' })
        .set(this.$card3, { transformOrigin: '0% 50%', rotationY: 91, backfaceVisibility: 'hidden' })
        .set(this.$card4, { transformOrigin: '50% 0%', rotationX: -91, backfaceVisibility: 'hidden' });
      
      if (lastPath === '/contact') {
        tl
          .to(this.$card4, { duration: 0.25, rotationX: 0, ease: 'power2.out' }, '+=1')
          .to(this.$card3, { duration: 0.25, rotationY: 0, ease: 'power2.out' })
          .to(this.$card2, { duration: 0.25, rotationX: 0, ease: 'power2.out' })
          .to(this.$card1, { duration: 0.25, rotationY: 0, ease: 'power2.out' });
      } else if (lastPath === '/projects') {
        tl
          .to(this.$card1, { duration: 0.25, rotationY: 0, ease: 'power2.out' }, '+=1')
          .to(this.$card4, { duration: 0.25, rotationX: 0, ease: 'power2.out' })
          .to(this.$card3, { duration: 0.25, rotationY: 0, ease: 'power2.out' })
          .to(this.$card2, { duration: 0.25, rotationX: 0, ease: 'power2.out' });
      } else if (lastPath === '/about') {
        tl
          .to(this.$card2, { duration: 0.25, rotationX: 0, ease: 'power2.out' }, '+=1.4')
          .to(this.$card1, { duration: 0.25, rotationY: 0, ease: 'power2.out' })
          .to(this.$card4, { duration: 0.25, rotationX: 0, ease: 'power2.out' })
          .to(this.$card3, { duration: 0.25, rotationY: 0, ease: 'power2.out' });
      } else if (lastPath === '/other' || lastPath === '/blog') {
        tl
          .to(this.$card3, { duration: 0.25, rotationY: 0, ease: 'power2.out' }, '+=1')
          .to(this.$card2, { duration: 0.25, rotationX: 0, ease: 'power2.out' })
          .to(this.$card1, { duration: 0.25, rotationY: 0, ease: 'power2.out' })
          .to(this.$card4, { duration: 0.25, rotationX: 0, ease: 'power2.out' });
      } else {
        tl
          .set(this.$card1, { rotationY: 0, x: '-100%' })
          .set(this.$card2, { rotationX: 0, x: '100%' })
          .set(this.$card3, { rotationY: 0, x: '100%' })
          .set(this.$card4, { rotationX: 0, x: '-100%' })
          .to(this.$card1, { duration: 0.45, x: '0%' }, 0.55)
          .to(this.$card2, { duration: 0.4, x: '0%' }, 0.45)
          .to(this.$card3, { duration: 0.5, x: '0%' }, 0.6)
          .to(this.$card4, { duration: 0.4, x: '0%' }, 0.4);
      }
    } else {
      let cards = [this.$card3, this.$card4, this.$card2, this.$card1];
      let delay = lastPath === '/contact' ? 0.15 : 0;
      tl
        .set(cards, { x: '100%', backfaceVisibility: 'hidden' })
        .to(cards, { duration: 0.4, x: '0%', ease: 'power2.inOut', delay: delay, stagger: 0.15 });
    }

    tl.call(next);
  }

  componentWillLeave(next) {
    const nextPath = window.location.pathname;
    const tl = gsap.timeline();

    if (this.props.isMediumSize) {
      tl
        .set(this.$card1, { transformOrigin: '100% 50%', backfaceVisibility: 'hidden' })
        .set(this.$card2, { transformOrigin: '50% 100%', backfaceVisibility: 'hidden' })
        .set(this.$card3, { transformOrigin: '0% 50%', backfaceVisibility: 'hidden' })
        .set(this.$card4, { transformOrigin: '50% 0%', backfaceVisibility: 'hidden' });
        
      if (nextPath === '/contact') {
        tl
          .to(this.$card1, { duration: 0.25, rotationY: -91, ease: 'power2.inOut' })
          .set(this.$card1, { opacity: 0 })
          .to(this.$card2, { duration: 0.25, rotationX: 91, ease: 'power2.inOut' })
          .set(this.$card2, { opacity: 0 })
          .to(this.$card3, { duration: 0.25, rotationY: 91, ease: 'power2.inOut' })
          .set(this.$card3, { opacity: 0 })
          .to(this.$card4, { duration: 0.25, rotationX: -91, ease: 'power2.inOut' })
          .set(this.$card4, { opacity: 0 });
      } else if (nextPath === '/projects') {
        tl
          .to(this.$card2, { duration: 0.25, rotationX: 91, ease: 'power2.inOut' })
          .set(this.$card2, { opacity: 0 })
          .to(this.$card3, { duration: 0.25, rotationY: 91, ease: 'power2.inOut' })
          .set(this.$card3, { opacity: 0 })
          .to(this.$card4, { duration: 0.25, rotationX: -91, ease: 'power2.inOut' })
          .set(this.$card4, { opacity: 0 })
          .to(this.$card1, { duration: 0.25, rotationY: -91, ease: 'power2.inOut' })
          .set(this.$card1, { opacity: 0 });
      } else if (nextPath === '/about') {
        tl
          .to(this.$card3, { duration: 0.25, rotationY: 91, ease: 'power2.inOut' })
          .set(this.$card3, { opacity: 0 })
          .to(this.$card4, { duration: 0.25, rotationX: -91, ease: 'power2.inOut' })
          .set(this.$card4, { opacity: 0 })
          .to(this.$card1, { duration: 0.25, rotationY: -91, ease: 'power2.inOut' })
          .set(this.$card1, { opacity: 0 })
          .to(this.$card2, { duration: 0.25, rotationX: 91, ease: 'power2.inOut' })
          .set(this.$card2, { opacity: 0 });
      } else if (nextPath === '/other' || nextPath === '/blog') {
        tl
          .to(this.$card4, { duration: 0.25, rotationX: -91, ease: 'power2.inOut' })
          .set(this.$card4, { opacity: 0 })
          .to(this.$card1, { duration: 0.25, rotationY: -91, ease: 'power2.inOut' })
          .set(this.$card1, { opacity: 0 })
          .to(this.$card2, { duration: 0.25, rotationX: 91, ease: 'power2.inOut' })
          .set(this.$card2, { opacity: 0 })
          .to(this.$card3, { duration: 0.25, rotationY: 91, ease: 'power2.inOut' })
          .set(this.$card3, { opacity: 0 });
      } else {
        tl
          .fromTo(this.$card1, { x: '0%' }, { duration: 0.45, x: '-100%', ease: 'power2.inOut' }, 0.15)
          .fromTo(this.$card2, { x: '0%' }, { duration: 0.4, x: '100%', ease: 'power2.inOut' }, 0.05)
          .fromTo(this.$card3, { x: '0%' }, { duration: 0.5, x: '100%', ease: 'power2.inOut' }, 0.2)
          .fromTo(this.$card4, { x: '0%' }, { duration: 0.4, x: '-100%', ease: 'power2.inOut' }, 0);
      }
    } else {
      let cards = [this.$card1, this.$card2, this.$card4, this.$card3];
      tl
        .set(cards, { backfaceVisibility: 'hidden' })
        .fromTo(cards, { x: '0%' }, { duration: 0.4, x: '100%', ease: 'power2.inOut', stagger: 0.15 });
    }
    
    tl.call(next);
  }

  render() {
    return (
      <div className={ `${styles} page-wrapper` }>
        <div
          ref={ card => { this.$card1 = card; } }
          className='menu-item'
        >
          <MenuItem to='/contact' bgColor=''>
            <h1>contact</h1>
          </MenuItem>
        </div>
        <div
          ref={ card => { this.$card2 = card; } }
          className='menu-item'
        >
          <MenuItem to='/projects' bgColor=''>
            <h1>projects</h1>
          </MenuItem>
        </div>
        <div
          ref={ card => { this.$card4 = card; } }
          className='menu-item'
        >
          <MenuItem to='/other' bgColor=''>
            <h1>other</h1>
          </MenuItem>
        </div>
        <div
          ref={ card => { this.$card3 = card; } }
          className='menu-item'
        >
          <MenuItem to='/about' bgColor=''>
            <h1>about</h1>
          </MenuItem>
        </div>
      </div>
    );
  }
}
