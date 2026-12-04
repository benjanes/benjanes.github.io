import CardCarousel from '../CardCarousel';
import other from '../../../content/other/other.json';
import { styles } from './styles.module.scss';

export default class Other extends CardCarousel {
  static items = other;
  static parent = 'other';
  static type = 'other';
  static styles = styles;
}
