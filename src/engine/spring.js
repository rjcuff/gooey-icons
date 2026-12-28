// A spring chases a target. It remembers its position and its speed, so when the
// target changes halfway through, it carries on from there instead of jumping.

// Small equal steps make the motion the same on 60Hz and 120Hz screens.
const STEP = 1 / 240;

export function createSpring() {
  return { position: 0, speed: 0, target: 0 };
}

// stiffness: how hard the target pulls. drag: how quickly speed is lost.
// Returns true once the spring has come to rest.
export function moveSpring(spring, stiffness, drag, seconds) {
  for (let timeLeft = seconds; timeLeft > 1e-6; timeLeft -= STEP) {
    const time = Math.min(timeLeft, STEP);
    const pull = (spring.target - spring.position) * stiffness;
    const slowdown = spring.speed * drag;
    spring.speed += (pull - slowdown) * time;
    spring.position += spring.speed * time;
  }

  const isSlow = Math.abs(spring.speed) < 0.02;
  const isClose = Math.abs(spring.target - spring.position) < 0.001;
  if (!isSlow || !isClose) return false;

  spring.position = spring.target;
  spring.speed = 0;
  return true;
}
