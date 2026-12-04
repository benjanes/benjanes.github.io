import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import TransitionGroup from '../TransitionGroup';
import InfoOverlay from '../sections/InfoOverlay';
import { resolveRoute } from '../../routes';
import { setShowOverlay } from '../../store';
import './styles.scss';

const isMedium = () => window.innerWidth > 768;

export default function App() {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const { postIdx, projIdx, isOverlayShown, overlayDetail } = useSelector(state => state.app);
  const [isMediumSize, setIsMediumSize] = useState(isMedium);

  // The page entering animates differently depending on where it came from.
  const [paths, setPaths] = useState({ current: pathname, last: null });
  let lastPath = paths.last;
  if (paths.current !== pathname) {
    lastPath = paths.current;
    setPaths({ current: pathname, last: paths.current });
  }

  useEffect(() => {
    const handleResize = () => setIsMediumSize(isMedium());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { Component: Page, params } = resolveRoute(pathname);

  return (
    <div>
      <header className='site-header'>
        <Link to='/' className='header-link'>
          <h1>www.benjanes.com</h1>
        </Link>
      </header>
      <TransitionGroup component='div' className='main-transition'>
        <Page
          key={ pathname }
          params={ params }
          lastPath={ lastPath }
          postIdx={ postIdx }
          projIdx={ projIdx }
          isMediumSize={ isMediumSize }
        />
      </TransitionGroup>
      <TransitionGroup>
        { isOverlayShown && (
          <InfoOverlay
            key='overlay'
            detail={ overlayDetail }
            setShowOverlay={ show => dispatch(setShowOverlay(show)) }
          />
        ) }
      </TransitionGroup>
      <div className={ `app-bg ${ pathname.slice(1) }` }></div>
    </div>
  );
}
