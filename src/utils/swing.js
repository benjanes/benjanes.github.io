import { gsap } from 'gsap';

// The fold transitions swing tiles one after another. Each tile has its own
// ease, but played back to back at equal durations the sequence keeps a
// steady beat. These helpers build the swings into a paused timeline and
// tween its playhead instead, so the sequence as a whole has an ease too.
//
// A leave and the enter that follows it take one second each, the enter
// waiting for the leave, so together they read as one gesture: the leave
// gathers speed and the enter settles. The two eases below meet at the same
// speed at the handoff, so the motion carries through it without a hitch.

// A mix of linear and t^power easing. `amount` 0 is linear and 1 is the full
// curve (power 2 is power1.in, 3 is power2.in); partway keeps the first tile
// from dragging, as it would from a standstill.
const accelerate = (amount, power) => t => t + amount * (t ** power - t);
const decelerate = (amount, power) => t => 1 - accelerate(amount, power)(1 - t);

export const LEAVE_EASE = accelerate(1, 3);
export const ENTER_EASE = decelerate(1, 3);

function playEased(swings, ease) {
  swings.pause();
  return gsap.to(swings, { progress: 1, duration: swings.duration(), ease });
}

// Each step is [element, vars]: the rotation to swing to, and any duration
// that differs from the default.

// Swings tiles away, hiding each as it goes edge on. Returns a tween to add
// to the page's timeline.
export function swingOut(steps, { duration = 0.25, ease = 'power2.inOut', sequenceEase = LEAVE_EASE } = {}) {
  const swings = gsap.timeline();
  steps.forEach(([el, vars]) => {
    swings
      .to(el, { duration, ease, ...vars })
      .set(el, { opacity: 0 });
  });
  return playEased(swings, sequenceEase);
}

// Swings tiles into place. Returns a tween to add to the page's timeline.
export function swingIn(steps, { duration = 0.25, ease = 'power2.out', sequenceEase = ENTER_EASE } = {}) {
  const swings = gsap.timeline();
  steps.forEach(([el, vars]) => {
    swings.to(el, { duration, ease, ...vars });
  });
  return playEased(swings, sequenceEase);
}
