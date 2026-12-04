import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import ScrollProgressBar from '../../components/sections/ScrollProgressBar';
import { getPost } from '../../store';
import { styles } from './styles.module.scss';

export default function PostContainer({ params }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const post = useSelector(state => state.app.post);
  const file = `${params.year}-${params.month}-${params.day}-${params.filename}`;

  useEffect(() => {
    dispatch(getPost(file));
  }, [dispatch, file]);

  // Posts link to each other with root-relative hrefs; route those in-app.
  const handleClick = e => {
    const link = e.target.closest('a');
    const href = link && link.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    e.preventDefault();
    navigate(href);
  };

  if (!post) return <div className={ styles } />;
  const { meta, content } = post;

  return (
    <div className={ styles }>
      <div itemScope itemType='http://schema.org/BlogPosting'>
        <meta itemProp='keywords' content={ meta.tags.join(',') } />
        <meta itemProp='description' content={ meta.desc } />
        <header>
          <h1 itemProp='name'>{ meta.title }</h1>
          <time itemProp='datePublished' dateTime={ meta.date }>
            { `${ parseInt(meta.month, 10) }-${ parseInt(meta.day, 10) }-${ meta.year }` }
          </time>
        </header>
        <article
          className='content'
          itemProp='articleBody'
          dangerouslySetInnerHTML={{ __html: content }}
          onClick={ handleClick }
        />
      </div>
      <ScrollProgressBar maxRows={ 40 } />
    </div>
  );
}
