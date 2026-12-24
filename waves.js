const Waves = (() => {
  const STEP = Math.PI / 4;
  const waveHeight = (column, row, phaseX, phaseZ, amplitude) =>
    Math.sin(phaseX + (column % 8) * STEP) * Math.sin(phaseZ + (row % 8) * STEP) * amplitude;
  const originalHeight = (height) => Math.round(height);
  const newHeight = (height) => Math.round(height * 16) / 16;

  function start(canvas, still) {
    const context = canvas.getContext('2d');
    let visible = false;
    let frame = 0;
    let ends = 0;

    function draw(time) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
      if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const middle = width / 2;
      const spacing = Math.max(20, Math.min(46, width / 20));
      const unit = spacing * 0.7;
      const level = height * 0.55;
      const phase = 0.55 + time * 0.0007;
      const point = (column, round) => level - round(waveHeight(column + 800, 0, phase, 0.46, 3.4)) * unit;

      const surface = (round, from, to) => {
        const first = Math.floor((from - middle) / spacing);
        const last = Math.ceil((to - middle) / spacing);
        for (let column = first; column <= last; column++) {
          context.lineTo(middle + column * spacing, point(column, round));
        }
      };
      for (const [round, from, to] of [[originalHeight, 0, middle], [newHeight, middle, width]]) {
        context.save();
        context.beginPath();
        context.rect(from - 1, 0, to - from + 1, height);
        context.clip();
        context.beginPath();
        context.moveTo(from - spacing, height);
        surface(round, from, to);
        context.lineTo(to + spacing, height);
        context.closePath();
        context.fillStyle = getComputedStyle(canvas).color;
        context.fill();
        context.restore();
      }
    }

    function loop(time) {
      draw(time);
      if (visible && !still() && time < ends) frame = requestAnimationFrame(loop);
    }
    const restart = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      ends = performance.now() + 5000;
      if (visible) restart();
    }).observe(canvas);
    window.addEventListener('resize', restart);
  }

  return { waveHeight, originalHeight, newHeight, start };
})();

if (typeof module !== 'undefined') module.exports = Waves;
