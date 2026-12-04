import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { setPostIdx, setProjIdx, setTransitionDirection } from '../../../store';
import { styles } from './styles.module.scss';

export default function NavCard({ parent, homeAtTop, includeDirBtns, isAnimating, isMediumSize, onDeck, offScreen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { postIdx, projIdx } = useSelector(state => state.app);

  const step = (direction, delta) => {
    if (isAnimating) return;
    dispatch(setTransitionDirection(direction));
    if (parent === 'blog') dispatch(setPostIdx(postIdx + delta));
    else if (parent === 'projects') dispatch(setProjIdx(projIdx + delta));
  };

  const handleHomeClick = e => {
    e.preventDefault();
    if (isAnimating) return;
    navigate('/');
  };

  const homeBtn = (
    <a className='home-btn' onClick={ handleHomeClick } href='/'>
      <span><i className='fa-solid fa-house' /></span>
    </a>
  );
  const title = <div className='title'><h2>{ parent }</h2></div>;
  const titleFirst = homeAtTop || !isMediumSize;

  return (
    <div className={ `${styles} nav-card` }>
      { titleFirst && title }
      { titleFirst && homeBtn }
      { includeDirBtns && (
        <div
          className={ `nav-btn back-btn ${ !offScreen ? 'disabled' : '' }` }
          onClick={ offScreen ? () => step('reverse', -1) : null }
        >
          <span><i className='fa-solid fa-chevron-left' /></span>
        </div>
      ) }
      { includeDirBtns && (
        <div
          className={ `nav-btn forward-btn ${ !onDeck ? 'disabled' : '' }` }
          onClick={ onDeck ? () => step('forward', 1) : null }
        >
          <span><i className='fa-solid fa-chevron-right' /></span>
        </div>
      ) }
      { !titleFirst && homeBtn }
      { !titleFirst && title }
    </div>
  );
}
