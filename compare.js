const viewer = document.querySelector('.viewer');
const wipe = document.getElementById('wipe');
const sceneButtons = [...document.querySelectorAll('[data-scene]')];
const sides = ['left', 'right'].map((side) => ({
  image: document.getElementById(`${side}-image`),
  select: document.getElementById(`${side}-version`),
}));
let scene = 'hoth';

function show() {
  const name = sceneButtons.find((button) => button.dataset.scene === scene).textContent;
  for (const { image, select } of sides) {
    image.src = `images/${scene}_${select.value}.jpg`;
    image.alt = `${name}, ${select.selectedOptions[0].text}`;
  }
}

wipe.addEventListener('input', () => viewer.style.setProperty('--wipe', `${wipe.value}%`));
for (const { select } of sides) select.addEventListener('change', show);
for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    scene = button.dataset.scene;
    for (const other of sceneButtons) other.setAttribute('aria-pressed', String(other === button));
    show();
  });
}
show();
