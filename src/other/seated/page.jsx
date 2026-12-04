import CardCarousel from '../../components/pages/CardCarousel';
import Other from '../../components/pages/Other';
import photos from './photos.json';
import { styles } from './styles.module.scss';

// Pictures from recent Instagram posts. photos.json and the images in
// public/instagram come from `npm run instagram -- <export>`
// (scripts/import-instagram.js).
export default class Seated extends CardCarousel {
  static items = photos;
  static parent = 'seated';
  static title = 'pictures made while seated';
  static type = 'photo';
  static parentCarousel = Other;
  static homeTo = '/other';
  static homeIcon = 'fa-arrow-turn-up';
  static styles = styles;
}
