import { useEffect, useRef, useState } from 'react';
import squares from './animations/squares';
import lattice from './animations/lattice';
import orbit from './animations/orbit';
import { randomTheme } from './theme';
import { styles } from './styles.module.scss';

// One of the old site's background animations, in a random warm theme. Each
// visit picks again, never the animation or the hue of the visit before.
const ANIMATIONS = [squares, lattice, orbit];
let last = { animation: null, hue: null };

function pick() {
  const choices = ANIMATIONS.map((_, i) => i).filter(i => i !== last.animation);
  const animation = choices[Math.floor(Math.random() * choices.length)];
  return { animation, theme: randomTheme(last.hue) };
}

export default function Surprise() {
  // Picked once per visit (StrictMode may call this twice; one result is kept).
  const [{ animation, theme }] = useState(pick);
  const canvas = useRef(null);

  useEffect(() => {
    last = { animation, hue: theme.hue };
    return ANIMATIONS[animation](canvas.current, theme.color);
  }, [animation, theme]);

  return (
    <div className={ styles } style={{ backgroundColor: theme.background }}>
      <canvas ref={ canvas } data-animation={ ANIMATIONS[animation].name } />
    </div>
  );
}
