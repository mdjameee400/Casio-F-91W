// Interactive 3D Rotating Octagonal Case & Module 593 Wireframe Blueprint for Chrono91
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = 0.45;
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
    hoverBoost = 0.015;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Octagonal F-91W stepped case vertices (normalized 3D coordinates)
  const octagonPoints = (w: number, h: number, chamfer: number, z: number) => [
    { x: -w + chamfer, y: -h, z },
    { x: w - chamfer, y: -h, z },
    { x: w, y: -h + chamfer, z },
    { x: w, y: h - chamfer, z },
    { x: w - chamfer, y: h, z },
    { x: -w + chamfer, y: h, z },
    { x: -w, y: h - chamfer, z },
    { x: -w, y: -h + chamfer, z },
  ];

  const frontOuter = octagonPoints(0.66, 0.72, 0.16, 0.14);
  const backOuter = octagonPoints(0.66, 0.72, 0.16, -0.14);
  const bezelInner = octagonPoints(0.52, 0.56, 0.11, 0.17);
  const lcdScreen = octagonPoints(0.38, 0.25, 0.04, 0.175);

  const project = (pt: { x: number; y: number; z: number }, cx: number, cy: number, scale: number, rotY: number) => {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const tiltX = 0.28;
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);

    const x1 = pt.x * cosY + pt.z * sinY;
    const z1 = -pt.x * sinY + pt.z * cosY;

    const y2 = pt.y * cosX - z1 * sinX;
    const z2 = pt.y * sinX + z1 * cosX;

    const persp = 2.6 / (2.6 - z2);
    return {
      x: cx + x1 * scale * persp,
      y: cy + y2 * scale * persp,
    };
  };

  const drawLoop = (
    pts: { x: number; y: number; z: number }[],
    cx: number,
    cy: number,
    scale: number,
    rotY: number,
    color: string,
    lineWidth: number
  ) => {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    pts.forEach((pt, idx) => {
      const p = project(pt, cx, cy, scale, rotY);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
  };

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.48;
    const scale = Math.min(w, h) * 0.42;
    const lw = Math.max(1.2, w / 420);

    if (!prefersReduced) {
      yaw += 0.0055 + hoverBoost;
    }

    const colCase = 'rgba(242, 244, 243, 0.24)';
    const colBlue = 'rgba(0, 119, 200, 0.88)';
    const colLcd = 'rgba(143, 158, 139, 0.72)';
    const colGold = 'rgba(212, 175, 55, 0.85)';

    // Outer stepped case back + front + depth connectors
    drawLoop(backOuter, cx, cy, scale, yaw, colCase, lw);
    drawLoop(frontOuter, cx, cy, scale, yaw, 'rgba(242, 244, 243, 0.42)', lw * 1.15);

    ctx.beginPath();
    ctx.strokeStyle = colCase;
    ctx.lineWidth = lw;
    for (let i = 0; i < frontOuter.length; i++) {
      const p1 = project(frontOuter[i], cx, cy, scale, yaw);
      const p2 = project(backOuter[i], cx, cy, scale, yaw);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.stroke();

    // Electric blue dial border & classic LCD screen frame
    drawLoop(bezelInner, cx, cy, scale, yaw, colBlue, lw * 1.5);
    drawLoop(lcdScreen, cx, cy, scale, yaw, colLcd, lw * 1.2);

    // 3 stainless steel side pusher nodes (Light, Mode, Start/Stop)
    const pushers = [
      { x: -0.71, y: -0.26, z: 0.0 },
      { x: -0.71, y: 0.26, z: 0.0 },
      { x: 0.71, y: 0.26, z: 0.0 },
    ];
    pushers.forEach((btn) => {
      const p = project(btn, cx, cy, scale, yaw);
      ctx.beginPath();
      ctx.fillStyle = colGold;
      ctx.arc(p.x, p.y, Math.max(2.5, lw * 2.3), 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle strap lug guides top and bottom
    const lugPairs = [
      [{ x: -0.34, y: -0.72, z: 0.06 }, { x: -0.34, y: -1.04, z: -0.05 }],
      [{ x: 0.34, y: -0.72, z: 0.06 }, { x: 0.34, y: -1.04, z: -0.05 }],
      [{ x: -0.34, y: 0.72, z: 0.06 }, { x: -0.34, y: 1.04, z: -0.05 }],
      [{ x: 0.34, y: 0.72, z: 0.06 }, { x: 0.34, y: 1.04, z: -0.05 }],
    ];
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(242, 244, 243, 0.16)';
    ctx.lineWidth = lw;
    lugPairs.forEach(([a, b]) => {
      const pa = project(a, cx, cy, scale, yaw);
      const pb = project(b, cx, cy, scale, yaw);
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
    });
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
