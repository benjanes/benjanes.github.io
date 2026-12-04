import { Link } from 'react-router';
import { styles } from './styles.module.scss';

export default function MenuItem({ to, bgColor, children }) {
  return (
    <Link className={ styles } to={ to } style={{ backgroundColor: bgColor }}>
      { children }
    </Link>
  );
}
