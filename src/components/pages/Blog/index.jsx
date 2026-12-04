import CardCarousel from '../CardCarousel';
import posts from '../../../content/posts/posts.json';
import { styles } from './styles.module.scss';

// Off the home menu for now, but /blog and post URLs still work.
export default class Blog extends CardCarousel {
  static items = posts;
  static parent = 'blog';
  static type = 'post';
  static styles = styles;
}
