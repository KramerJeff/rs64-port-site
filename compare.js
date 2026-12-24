const wipeAt = (x, box) => Math.min(100, Math.max(0, ((x - box.left) / box.width) * 100));

function startCompare(root) {
  const viewer = root.querySelector('.viewer');
  const wipe = root.querySelector('.wipe');
  const buttons = [...root.querySelectorAll('[data-scene]')];
  const sides = ['left', 'right'].map((side) => ({
    image: root.querySelector(`.${side}`),
    select: root.querySelector(`[data-side="${side}"]`),
    tag: root.querySelector(`.tag-${side}`),
  }));
  const prefix = root.dataset.prefix ?? '';
  let scene = buttons.find((button) => button.getAttribute('aria-pressed') === 'true')?.dataset.scene;

  const move = (value) => viewer.style.setProperty('--wipe', `${value}%`);
  const show = () => {
    root.dataset.scene = scene;
    const name = buttons.find((button) => button.dataset.scene === scene).textContent;
    for (const { image, select, tag } of sides) {
      const version = select ? select.value : image.dataset.version;
      const label = select ? select.selectedOptions[0].text : image.dataset.label;
      image.src = `images/${prefix}${scene}_${version}.jpg`;
      image.alt = `${name}, ${label}`;
      tag.textContent = label;
    }
  };

  wipe.addEventListener('input', () => move(wipe.value));
  viewer.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const value = wipeAt(event.clientX, viewer.getBoundingClientRect());
    wipe.value = value;
    move(value);
  });
  for (const { select } of sides) select?.addEventListener('change', show);
  for (const button of buttons) {
    button.addEventListener('click', () => {
      scene = button.dataset.scene;
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      show();
    });
  }
}

if (typeof document !== 'undefined') document.querySelectorAll('.compare').forEach(startCompare);
if (typeof module !== 'undefined') module.exports = { startCompare, wipeAt };
