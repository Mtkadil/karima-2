// Rotating Moroccan Eight-Point Khatam Rosette in Maison Karima Oro & Bordeaux
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0;
  const targetSpeed = 0.0038;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.008;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const drawSquare = (
    cx: number,
    cy: number,
    half: number,
    rot: number,
    stroke: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = stroke;
    ctx.strokeRect(-half, -half, half * 2, half * 2);
    ctx.restore();
  };

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(197, 160, 89, 0.25)'
      : 'rgba(197, 160, 89, 0.38)';
    const strokeAccent = isDark
      ? 'rgba(197, 160, 89, 0.72)'
      : 'rgba(92, 30, 46, 0.48)';

    const cx = w * 0.76;
    const cy = h * 0.45;
    const base = Math.min(w, h) * 0.34;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 460);

    const scales = [1.0, 0.76, 0.54, 0.32];
    scales.forEach((s, idx) => {
      const col = idx === 1 ? strokeAccent : strokeMain;
      const dir = idx % 2 === 0 ? 1 : -1;
      drawSquare(cx, cy, base * s, angle * dir, col);
      drawSquare(cx, cy, base * s, angle * dir + Math.PI / 4, col);
    });

    ctx.beginPath();
    ctx.strokeStyle = strokeMain;
    ctx.arc(cx, cy, base * 1.18, 0, Math.PI * 2);
    ctx.stroke();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
