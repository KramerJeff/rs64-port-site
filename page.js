const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
Waves.start(document.getElementById('tide'), () => calm.matches);
