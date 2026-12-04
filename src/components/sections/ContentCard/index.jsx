import { Link } from 'react-router';
import ProjectLinks from '../ProjectLinks';
import PhotoCard from '../PhotoCard';
import { styles } from './styles.module.scss';

// Where a whole card links to, if anywhere. An "other" card opens its own
// view when it names one; otherwise, like a project, it shows its links.
export function cardPath(type, content) {
  if (type === 'post') {
    return content ? `/${content.year}/${content.month}/${content.day}/${content.filename}` : '#';
  }
  if (type === 'other' && content?.view) return `/other/${content.view}`;
  return null;
}

export default function ContentCard({ type, content, isMediumSize }) {
  if (type === 'photo') {
    return (
      <div className={ `${styles} card-container-outer` }>
        { content && <PhotoCard photo={ content } isMediumSize={ isMediumSize } /> }
      </div>
    );
  }

  const to = cardPath(type, content);
  const body = content && (
    <div className='card-container'>
      <h2>{ content.title }</h2>
      { isMediumSize && (
        <div className='addl-info'>
          <div className='addl-info-inner'>
            <p>{ content.desc }</p>
            { type === 'post' && <p>[{ content.tags.join(', ') }]</p> }
            { !to && <ProjectLinks content={ content } /> }
          </div>
        </div>
      ) }
    </div>
  );

  return (
    <div className={ `${styles} card-container-outer` }>
      { to ? <Link className='post-link' to={ to }>{ body }</Link> : body }
    </div>
  );
}
