import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { sectionIdx, setIdx, setTransitionDirection } from '../../../store';
import { styles } from './styles.module.scss';

export default function NavCard({ parent, title: titleText = parent, homeTo = '/', homeIcon = 'fa-house', homeAtTop, includeDirBtns, isAnimating, isMediumSize, onDeck, offScreen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const indices = useSelector(state => state.app.indices);

  const step = (direction, delta) => {
    if (isAnimating) return;
    dispatch(setTransitionDirection(direction));
    dispatch(setIdx({ section: parent, idx: sectionIdx(indices, parent) + delta }));
  };

  const handleHomeClick = e => {
    e.preventDefault();
    if (isAnimating) return;
    navigate(homeTo);
  };

  const homeBtn = (
    <a className='home-btn' onClick={ handleHomeClick } href={ homeTo }>
      <span><i className={ `fa-solid ${ homeIcon }` } /></span>
    </a>
  );
  const title = <div className='title'><h2>{ titleText }</h2></div>;
  const titleFirst = homeAtTop || !isMediumSize;

  return (
    <div className={ `${styles} nav-card ${ includeDirBtns ? '' : 'no-dir-btns' }` }>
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
