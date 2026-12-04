import { Link } from 'react-router';
import ProjectLinks from '../ProjectLinks';
import { styles } from './styles.module.scss';

export default function ContentCard({ type, content, isMediumSize }) {
  const body = content && (
    <div className='card-container'>
      <h2>{ content.title }</h2>
      { isMediumSize && (
        <div className='addl-info'>
          <div className='addl-info-inner'>
            <p>{ content.desc }</p>
            { type === 'post' && <p>[{ content.tags.join(', ') }]</p> }
            { type === 'project' && <ProjectLinks content={ content } /> }
          </div>
        </div>
      ) }
    </div>
  );

  return (
    <div className={ `${styles} card-container-outer` }>
      { type === 'post' && (
        <Link
          className='post-link'
          to={ content ? `/${content.year}/${content.month}/${content.day}/${content.filename}` : '#' }
        >
          { body }
        </Link>
      ) }
      { type === 'project' && body }
    </div>
  );
}
