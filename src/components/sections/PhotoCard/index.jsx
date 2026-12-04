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

function ViewOnInstagram({ href }) {
  return (
    <a
      className='view-on-instagram'
      href={ href }
      target='_blank'
      rel='noreferrer'
      onClick={ e => e.stopPropagation() }
    >View on Instagram</a>
  );
}

// A photo's caption, where it's from, and a link back to it. Strava photos
// (scripts/sync-strava.js) name their run and link to it; Instagram ones
// (scripts/import-instagram.js) link to the profile.
export function PhotoInfo({ photo }) {
  return (
    <div className='photo-info'>
      { photo.caption && <p className='photo-caption'>{ photo.caption }</p> }
      <p>{ [photo.activity, photo.dateLabel].filter(Boolean).join(' · ') }</p>
      { photo.activityUrl && <ViewOnStrava href={ photo.activityUrl } /> }
      { photo.instagramUrl && <ViewOnInstagram href={ photo.instagramUrl } /> }
    </div>
  );
}

// A photo filling its card, with its caption and a link back to it on hover.
// Clicking the card opens it larger in the info overlay (see CardSlot).
export default function PhotoCard({ photo, isMediumSize }) {
  return (
    <div className={ `${styles} photo-card` }>
      <img src={ photo.img } alt={ photo.caption || photo.activity || '' } />
      { isMediumSize && <PhotoInfo photo={ photo } /> }
    </div>
  );
}
