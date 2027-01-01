// Trace a twisted ring of fine loops at the screen's native resolution.
(() => {
  const canvas = document.querySelector('#mesh');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { cos, sin, PI } = Math;
  const turn = PI * 2;
  let renderedWidth = 0;

  function point(t, phase) {
    const twist = phase + 2 * t + 0.9 * sin(3 * t);
    const r = 166 + 16 * sin(3 * t) + 79 * cos(twist);
    const x = r * cos(t);
    const y = r * sin(t) * 0.7 + 55 * sin(twist) + 27 * cos(2 * t);
    return [x * 0.96 + y * 0.34, y * 0.94 - x * 0.34];
  }

  function draw() {
    const width = Math.min(1600, Math.round(canvas.clientWidth * devicePixelRatio));
    if (!width || width === renderedWidth) return;
    renderedWidth = width;
    canvas.width = width;
    canvas.height = Math.round(width * 500 / 660);
    ctx.scale(width / 660, canvas.height / 500);
    ctx.translate(330, 250);

    const spectrum = ctx.createLinearGradient(-220, -110, 200, 130);
    spectrum.addColorStop(0, '#7558ff');
    spectrum.addColorStop(0.32, '#426bff');
    spectrum.addColorStop(0.62, '#377fff');
    spectrum.addColorStop(0.89, '#38beff');
    spectrum.addColorStop(1, '#6af4ff');
    ctx.strokeStyle = spectrum;
    ctx.fillStyle = spectrum;
    ctx.lineWidth = 0.91;

    const loops = 104;
    const steps = 420;
    for (let i = 0; i < loops; i++) {
      const phase = i / loops * turn;
      ctx.beginPath();
      for (let j = 0; j < steps; j++) {
        ctx.lineTo(...point(j / steps * turn, phase));
      }
      ctx.closePath();
      ctx.globalAlpha = 0.58 + 0.35 * sin(phase * 3);
      ctx.stroke();
    }

    // Keep the particles in the same positions when the viewport changes.
    let seed = 47;
    function random() {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647;
    }
    for (let i = 0; i < 5600; i++) {
      const [x, y] = point(random() * turn, random() * turn);
      const spread = 3 + 117 * random() ** 4;
      ctx.globalAlpha = random() * 0.85;
      ctx.beginPath();
      ctx.arc(x + (random() - 0.5) * spread, y + (random() - 0.5) * spread, 0.33 + random() ** 5, 0, turn);
      ctx.fill();
    }
  }

  draw();
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(draw, 150);
  });
})();
