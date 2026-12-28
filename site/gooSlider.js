// Adds the Gooeyness slider to container. Goo is a number from 0 (thick) to 1 (runny).
//   onChange  receives the new goo
//   onHold    runs when it starts moving, so the icon can stretch and show its necks
//   onLetGo   runs when the finger, mouse or key is let go
// Returns showColor, which fills the track in the icon's color.
export function createGooSlider(container, { onChange, onHold, onLetGo }) {
  const range = document.createElement('input');
  range.type = 'range';
  range.min = 0;
  range.max = 100;
  range.step = 5;
  range.setAttribute('aria-label', 'Gooeyness');

  const slider = document.createElement('label');
  slider.className = 'goo-slider';
  slider.append(createEnd('Thick'), range, createEnd('Runny'));
  container.append(slider);

  let isHeld = false;

  range.addEventListener('input', () => {
    fillTrack();
    onChange(range.value / 100);
    if (isHeld) return;
    isHeld = true;
    onHold();
  });

  for (const type of ['pointerup', 'pointercancel', 'keyup', 'blur']) {
    range.addEventListener(type, () => {
      if (!isHeld) return;
      isHeld = false;
      onLetGo();
    });
  }

  function fillTrack() {
    slider.style.setProperty('--filled', range.value / 100);
  }

  function showColor(color) {
    slider.style.setProperty('--fill', color);
  }

  fillTrack();
  return { showColor };
}

// Thick and Runny are for the eye. The name of the slider is only Gooeyness.
function createEnd(text) {
  const end = document.createElement('span');
  end.className = 'goo-end';
  end.textContent = text;
  end.setAttribute('aria-hidden', 'true');
  return end;
}
