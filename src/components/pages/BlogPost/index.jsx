import { gsap } from 'gsap';
import { Component } from 'react';
import { Link } from 'react-router';
import PostContainer from '../../../containers/PostContainer';
import { styles } from './styles.module.scss';

export default class BlogPost extends Component {
  componentWillEnter(next) {
    // switch this for nav between posts
    const tl = gsap.timeline();

    if (this.props.lastPath === '/blog') {
      tl
        .set([this.$btn1, this.$btn2], { x: '-100%', backfaceVisibility: 'hidden' })
        .to(this.$btn1, { duration: 0.4, x: '0%', ease: 'power2.inOut' }, '+=1')
        .to(this.$btn2, { duration: 0.4, x: '0%', ease: 'power2.inOut' }, 1.15);
    }
    tl.call(next);
  }

  componentWillLeave(next) {
    // switch this for nav between posts...
    const el = this.$root;
    const tl = gsap.timeline();

    let delay = 1;

    // console.log(this.props.lastPath);
    // console.log(this.props.location.pathname);

    // if (/\/\d\d\d\d\//.test(this.props.location.pathname)) {
    //   delay = 0.4;
    //   tl.to(el, { duration: 0.4, opacity: 0 });
    // } else {
      tl
        .set([this.$btn1, this.$btn2], { x: '0%', backfaceVisibility: 'hidden' })
        .set(el, { zIndex: -1 })
        .to([this.$btn1, this.$btn2], { duration: 0.3, x: '-100%', ease: 'power2.inOut', stagger: 0.15 });
    // }

    tl.call(next, null, delay);
  }

  render() {
    return (
      <div ref={ el => { this.$root = el; } } className={ styles }>
        <div
          className='post-nav-btn'
          ref={ btn => { this.$btn1 = btn; } }
        >
          <Link
            to='/blog'
          >
            <span><i className='fa-solid fa-chevron-left' /></span>
          </Link>
        </div>
        <div
          className='post-nav-btn'
          ref={ btn => { this.$btn2 = btn; } }
        >
          <Link
            to='/'
          >
            <span><i className='fa-solid fa-house' /></span>
          </Link>
        </div>

        <PostContainer
          params={ this.props.params }
        />
      </div>
    );
  }
}
