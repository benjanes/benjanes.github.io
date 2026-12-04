import { Component } from 'react';
import { gsap } from 'gsap';
import { useDispatch, useSelector } from 'react-redux';
import ContentCard from '../ContentCard';
import { setShowOverlay, setOverlayDetail } from '../../../store';
import { styles } from './styles.module.scss';

const keyFrames = {
  current: {
    'LTR': [{ x: '0%', y: '0%' }, { x: '100%', y: '0%', ease: 'power2.inOut' }],
    'RTL': [{ x: '0%', y: '0%' }, { x: '-100%', y: '0%', ease: 'power2.inOut' }],
    'TTB': [{ x: '0%', y: '0%' }, { x: '0%', y: '100%', ease: 'power2.inOut' }],
    'BTT': [{ x: '0%', y: '0%' }, { x: '0%', y: '-100%', ease: 'power2.inOut' }]
  },
  next: {
    'LTR': [{ x: '-100%', y: '0%' }, { x: '0%', y: '0%', ease: 'power2.inOut' }],
    'RTL': [{ x: '100%', y: '0%' }, { x: '0%', y: '0%', ease: 'power2.inOut' }],
    'TTB': [{ x: '0%', y: '-100%' }, { x: '0%', y: '0%', ease: 'power2.inOut' }],
    'BTT': [{ x: '0%', y: '100%' }, { x: '0%', y: '0%', ease: 'power2.inOut' }]
  }
};

// Photos can share a title-less run, so they're told apart by id.
const cardKey = card => card && (card.id ?? card.title);

class CardSlot extends Component {
  constructor(props) {
    super(props);

    this.state = {
      next: null,
      post: props.current,
    };

    this.handleClick = this.handleClick.bind(this);
  }

  componentDidUpdate(prevProps) {
    const { current } = this.props;
    if (current !== prevProps.current && cardKey(current) !== cardKey(this.state.post)) {
      this.setState({ next: current }, this.startTransition);
    }
  }

  // StrictMode unmounts and remounts the same instance in development.
  componentDidMount() {
    this.unmounted = false;
  }

  componentWillUnmount() {
    this.unmounted = true;
    if (this.delayedCall) this.delayedCall.kill();
    this.props.setShowOverlay(false);
  }

  startTransition() {
    const forward = this.props.transitionDirection === 'forward';
    const currDelay = this.props[forward ? 'delayCurrent' : 'delayCurrentReverse'];
    const nextDelay = this.props[forward ? 'delayNext' : 'delayNextReverse'];

    let currentKF, nextKF, duration;
    if (this.props.isMediumSize) {
      currentKF = keyFrames.current[this.props[forward ? 'directionCurrent' : 'directionCurrentReverse']];
      nextKF = keyFrames.next[this.props[forward ? 'directionNext' : 'directionNextReverse']];
      duration = 0.2;
    } else {
      // Stacked, cards move down the stack going forward, or up it if the
      // carousel's newest card is at the bottom (stackUp).
      const mobileDir = forward === !this.props.stackUp ? 'TTB' : 'BTT';
      currentKF = keyFrames.current[mobileDir];
      nextKF = keyFrames.next[mobileDir];
      duration = 0.15;
    }

    gsap.fromTo(this.$current, { ...currentKF[0] }, { ...currentKF[1], duration, delay: currDelay });
    gsap.fromTo(this.$next, { ...nextKF[0] }, { ...nextKF[1], duration, delay: nextDelay });
    this.delayedCall = gsap.delayedCall(1, () => this.endTransition());
  }

  // The next card has slid in where the current one was, and the current one
  // has slid out, onto the neighbouring slot (where, showing the card that
  // moves there, it can't be told apart). Hide the current holder, give it the
  // next card's content, then, once any photo in it can be drawn, bring it
  // back and send the next holder away in the same frame. Moving it back
  // first would show the old card for a frame.
  endTransition() {
    gsap.set(this.$current, { autoAlpha: 0 });
    this.setState({ post: this.state.next }, () => {
      const swap = () => {
        if (this.unmounted) return;
        gsap.set(this.$current, { x: '0%', y: '0%', autoAlpha: 1 });
        gsap.set(this.$next, { x: '-1000%' });
        this.setState({ next: null });
      };
      const img = this.$current.querySelector('img');
      if (img) img.decode().then(swap, swap);
      else swap();
    });
  }

  handleClick() {
    this.props.setOverlayDetail(this.state.post);
    this.props.setShowOverlay(true);
  }

  render() {
    return (
      <div
        className={ styles }
        // Small screens show a card's detail on tap; photos open larger anywhere.
        onClick={ this.props.isMediumSize && this.props.type !== 'photo' ? undefined : this.handleClick }
      >
        <div
          ref={ next => { this.$next = next; } }
          className='card-holder'
        >
          <ContentCard
            type={ this.props.type }
            content={ this.state.next }
            isMediumSize={ this.props.isMediumSize }
          />
        </div>
        <div
          ref={ current => { this.$current = current; } }
          className='card-holder'
        >
          <ContentCard
            type={ this.props.type }
            content={ this.state.post }
            isMediumSize={ this.props.isMediumSize }
          />
        </div>
      </div>
    );
  }
}

// The slot keeps class state for its card swap; read the store here.
export default function ConnectedCardSlot(props) {
  const dispatch = useDispatch();
  const transitionDirection = useSelector(state => state.app.transitionDirection);
  return (
    <CardSlot
      { ...props }
      transitionDirection={ transitionDirection }
      setShowOverlay={ show => dispatch(setShowOverlay(show)) }
      setOverlayDetail={ detail => dispatch(setOverlayDetail(detail)) }
    />
  );
}
