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

  componentWillUnmount() {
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
      const mobileDir = forward ? 'TTB' : 'BTT';
      currentKF = keyFrames.current[mobileDir];
      nextKF = keyFrames.next[mobileDir];
      duration = 0.15;
    }

    gsap.fromTo(this.$current, { ...currentKF[0] }, { ...currentKF[1], duration, delay: currDelay });
    gsap.fromTo(this.$next, { ...nextKF[0] }, { ...nextKF[1], duration, delay: nextDelay });
    this.delayedCall = gsap.delayedCall(1, () => this.endTransition());
  }

  endTransition() {
    gsap.set(this.$current, { x: '0%', y: '0%' });
    this.setState({ post: this.state.next }, () => {
      gsap.set(this.$next, { x: '-1000%' });
      this.setState({ next: null });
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
