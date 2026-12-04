import { gsap } from 'gsap';
import { Component } from 'react';
import { styles } from './styles.module.scss';
import { swingIn, swingOut } from '../../../utils/swing';
import { Link } from 'react-router';

export default class About extends Component {
  componentWillEnter(next) {
    const tl = gsap.timeline();

    if (this.props.isMediumSize) {
      tl
        .set(this.$btn, { x: '-100%', backfaceVisibility: 'hidden' })
        .set(this.$card1, { transformOrigin: '50% 100%', rotationX: 91, backfaceVisibility: 'hidden' })
        .set(this.$card2, { transformOrigin: '0% 50%', rotationY: 91, backfaceVisibility: 'hidden' })
        .set(this.$card3, { transformOrigin: '50% 0%', rotationX: -91, backfaceVisibility: 'hidden' })
        .set(this.$card4, { transformOrigin: '100% 50%', rotationY: -91, backfaceVisibility: 'hidden' })
        .add(swingIn([
          [this.$card3, { rotationX: 0 }],
          [this.$card4, { rotationY: 0 }],
          [this.$card1, { rotationX: 0 }],
          [this.$card2, { rotationY: 0 }]
        ]), '+=1');
    }
    
    tl.call(next);
  }

  componentDidEnter() {
    gsap.to(this.$btn, { duration: 0.4, x: '0%', ease: 'power2.inOut' });
  }

  componentWillLeave(next) {
    const tl = gsap.timeline();
    const el = this.$root;

    tl
      .set(this.$btn, { backfaceVisibility: 'hidden', x: '0%' })
      .to(this.$btn, { duration: 0.4, x: '-100%', ease: 'power2.inOut' }, 0);
    
    if (this.props.isMediumSize) {
      tl
        .set(this.$card1, { transformOrigin: '50% 100%', rotationX: 0, backfaceVisibility: 'hidden' })
        .set(this.$card2, { transformOrigin: '0% 50%', rotationY: 0, backfaceVisibility: 'hidden' })
        .set(this.$card3, { transformOrigin: '50% 0%', rotationX: 0, backfaceVisibility: 'hidden' })
        .set(this.$card4, { transformOrigin: '100% 50%', rotationY: 0, backfaceVisibility: 'hidden' })
        .add(swingOut([
          [this.$card2, { rotationY: 91 }],
          [this.$card1, { rotationX: 91 }],
          [this.$card4, { rotationY: -91 }],
          [this.$card3, { rotationX: -91 }]
        ]));

    } else {
      tl.set(el, { zIndex: -1 });
    }
    
    tl.call(next, [], 1.4);
  }

  renderContent() {
    return (
      <div className='about-content'>
        <div className='about-content-inner'>
          <h1>hi</h1>
          <p>I'm a UI/UX-focused software developer based in Beacon, NY. Currently working on <a href='https://me.sh/'>Mesh</a> (formerly Clay), acquired by <a href='https://automattic.com/'>Automattic</a>. Previously at <a href='https://amperity.com/'>Amperity</a>/<a href='https://amperity.com/blog/a-new-day-amperity-acquires-custora'>Custora</a>/<a href='https://www.mccannny.com/'>McCann</a>.</p>
          <p>I'm very into vector graphics (SVG and canvas), interactive UI and animations, and UI/UX more generally. In my free time I can be found hiking with my kids and running around the Hudson Valley or working on generative design concepts.</p>
        </div>
      </div>
    )
  }

  render() {
    return (
      <div ref={ el => { this.$root = el; } } className={ `${styles} page-wrapper` }>
        <div
          ref={ card => { this.$card1 = card; } }
          className='about-panel'
        >
          { this.renderContent() }
        </div>
          
        { this.props.isMediumSize && <div
            ref={ card => { this.$card2 = card; } }
            className='about-panel'
          >
            { this.renderContent() }
          </div> }
        { this.props.isMediumSize && <div
          ref={ card => { this.$card4 = card; } }
          className='about-panel'
        >
          { this.renderContent() }
        </div> }
        { this.props.isMediumSize && <div
          ref={ card => { this.$card3 = card; } }
          className='about-panel'
        >
          { this.renderContent() }
        </div> }
        <div
          className='about-nav-btn'
          ref={ btn => { this.$btn = btn; } }
        >
          <Link
            to='/'
          >
            <span><i className='fa-solid fa-house' /></span>
          </Link>
        </div>
      </div>
    );
  }
}
