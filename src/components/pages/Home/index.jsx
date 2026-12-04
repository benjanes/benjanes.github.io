import { gsap } from 'gsap';
import { Component } from 'react';
import { styles } from './styles.module.scss';
import { swingIn, swingOut } from '../../../utils/swing';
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
      
      const c1 = [this.$card1, { rotationY: 0 }];
      const c2 = [this.$card2, { rotationX: 0 }];
      const c3 = [this.$card3, { rotationY: 0 }];
      const c4 = [this.$card4, { rotationX: 0 }];

      if (lastPath === '/contact') {
        tl.add(swingIn([c4, c3, c2, c1]), '+=1');
      } else if (lastPath === '/work') {
        tl.add(swingIn([c1, c4, c3, c2]), '+=1');
      } else if (lastPath === '/about') {
        tl.add(swingIn([c2, c1, c4, c3]), '+=1.4');
      } else if (lastPath === '/other' || lastPath === '/blog') {
        tl.add(swingIn([c3, c2, c1, c4]), '+=1');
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
        
      const c1 = [this.$card1, { rotationY: -91 }];
      const c2 = [this.$card2, { rotationX: 91 }];
      const c3 = [this.$card3, { rotationY: 91 }];
      const c4 = [this.$card4, { rotationX: -91 }];

      if (nextPath === '/contact') {
        tl.add(swingOut([c1, c2, c3, c4]));
      } else if (nextPath === '/work') {
        tl.add(swingOut([c2, c3, c4, c1]));
      } else if (nextPath === '/about') {
        tl.add(swingOut([c3, c4, c1, c2]));
      } else if (nextPath === '/other' || nextPath === '/blog') {
        tl.add(swingOut([c4, c1, c2, c3]));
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
      <div className={ `${styles} page-wrapper dim-group` }>
        <div
          ref={ card => { this.$card1 = card; } }
          className='menu-item dim-item'
        >
          <MenuItem to='/contact' bgColor=''>
            <h1>contact</h1>
          </MenuItem>
        </div>
        <div
          ref={ card => { this.$card2 = card; } }
          className='menu-item dim-item'
        >
          <MenuItem to='/work' bgColor=''>
            <h1>work</h1>
          </MenuItem>
        </div>
        <div
          ref={ card => { this.$card4 = card; } }
          className='menu-item dim-item'
        >
          <MenuItem to='/other' bgColor=''>
            <h1>other</h1>
          </MenuItem>
        </div>
        <div
          ref={ card => { this.$card3 = card; } }
          className='menu-item dim-item'
        >
          <MenuItem to='/about' bgColor=''>
            <h1>about</h1>
          </MenuItem>
        </div>
      </div>
    );
  }
}
