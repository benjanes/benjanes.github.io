import CardCarousel from '../../components/pages/CardCarousel';
import Other from '../../components/pages/Other';
import photos from './photos.json';
import { styles } from './styles.module.scss';

// Photos from recent public Strava runs. photos.json and the images in
// public/strava come from `npm run strava` (scripts/sync-strava.js).
export default class Running extends CardCarousel {
  static items = photos;
  static parent = 'running';
  static title = 'things seen while running';
  static type = 'photo';
  static parentCarousel = Other;
  static homeTo = '/other';
  static homeIcon = 'fa-arrow-turn-up';
  static styles = styles;
}
