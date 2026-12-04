import { gsap } from 'gsap';
import { Component, Suspense, lazy } from 'react';
import { Link } from 'react-router';
import { styles } from './styles.module.scss';

// An entry on the other page that needs more than a card has its own view,
// src/other/<view>/index.jsx, opened at /other/<view> and loaded only then.
const views = Object.fromEntries(
  Object.entries(import.meta.glob('../../../other/*/index.jsx')).map(
    ([file, load]) => [file.split('/').at(-2), lazy(load)]
  )
);

export default class OtherEntry extends Component {
  componentWillEnter(next) {
    const tl = gsap.timeline();

    if (this.props.lastPath === '/other') {
      tl
        .set([this.$btn1, this.$btn2], { x: '-100%', backfaceVisibility: 'hidden' })
        .to(this.$btn1, { duration: 0.4, x: '0%', ease: 'power2.inOut' }, '+=1')
        .to(this.$btn2, { duration: 0.4, x: '0%', ease: 'power2.inOut' }, 1.15);
    }
    tl.call(next);
  }

  componentWillLeave(next) {
    const tl = gsap.timeline();

    tl
      .set([this.$btn1, this.$btn2], { x: '0%', backfaceVisibility: 'hidden' })
      .set(this.$root, { zIndex: -1 })
      .to([this.$btn1, this.$btn2], { duration: 0.3, x: '-100%', ease: 'power2.inOut', stagger: 0.15 });

    tl.call(next, null, 1);
  }

  render() {
    const View = views[this.props.params.view];

    return (
      <div ref={ el => { this.$root = el; } } className={ styles }>
        <div
          className='entry-nav-btn'
          ref={ btn => { this.$btn1 = btn; } }
        >
          <Link to='/other'>
            <span><i className='fa-solid fa-chevron-left' /></span>
          </Link>
        </div>
        <div
          className='entry-nav-btn'
          ref={ btn => { this.$btn2 = btn; } }
        >
          <Link to='/'>
            <span><i className='fa-solid fa-house' /></span>
          </Link>
        </div>

        <div className='entry-view'>
          { View
            ? <Suspense fallback={ null }><View /></Suspense>
            : <p>Nothing here.</p> }
        </div>
      </div>
    );
  }
}
