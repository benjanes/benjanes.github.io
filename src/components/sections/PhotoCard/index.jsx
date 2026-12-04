import { styles } from './styles.module.scss';

// Strava's brand guidelines ask for this exact text, bold and in their orange,
// wherever a page links back to Strava data.
export function ViewOnStrava({ href }) {
  return (
    <a
      className='view-on-strava'
      href={ href }
      target='_blank'
      rel='noreferrer'
      onClick={ e => e.stopPropagation() }
    >View on Strava</a>
  );
}

export function PhotoInfo({ photo }) {
  return (
    <div className='photo-info'>
      { photo.caption && <p className='photo-caption'>{ photo.caption }</p> }
      <p>{ photo.activity } · { photo.dateLabel }</p>
      <ViewOnStrava href={ photo.activityUrl } />
    </div>
  );
}

// A photo filling its card, with its caption and a link to its run on hover.
// Clicking the card opens it larger in the info overlay (see CardSlot).
export default function PhotoCard({ photo, isMediumSize }) {
  return (
    <div className={ `${styles} photo-card` }>
      <img src={ photo.img } alt={ photo.caption || photo.activity } loading='lazy' />
      { isMediumSize && <PhotoInfo photo={ photo } /> }
    </div>
  );
}
