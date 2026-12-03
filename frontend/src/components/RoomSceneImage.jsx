import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

/**
 * RoomSceneImage
 *
 * Renders the room's Cloudinary photo as a full-bleed background, then
 * overlays two canvas layers on top via absolute positioning:
 *
 *   1. Grain layer   – static SVG-filter noise that simulates film grain.
 *   2. Dots layer    – tiny coloured particles that float/drift slowly.
 *
 * Dark room  → blood-red dots   (#C0000A)
 * Fantasy    → vivid-orange dots (#FF6B00)
 * Philo      → no colored dots (subtle neutral only)
 */

const ROOM_IMAGES = {
  dark:    'https://res.cloudinary.com/dbtm7etag/image/upload/v1796278026/dark-room_puabe8.png',
  fantasy: 'https://res.cloudinary.com/dbtm7etag/image/upload/v1796278029/fantasy-room_gqzraq.png',
  philo:   'https://res.cloudinary.com/dbtm7etag/image/upload/v1796278026/philo-room_j05wl1.png',
};

// dot accent per room  [r, g, b]  — null means no accent dots
const ROOM_DOT_COLOR = {
  dark:    [192, 0, 10],   // blood-red
  fantasy: [255, 107, 0],  // vivi-orange
  philo:   null,           // no colored dots for philo
};

// how many dots to spawn per 10 000 canvas pixels (density)
const DOT_DENSITY = 0.9;

function buildDots(w, h, colorRgb) {
  const area  = w * h;
  const count = Math.round((area / 10_000) * DOT_DENSITY);
  const dots  = [];
  const [r, g, b] = colorRgb || [200, 200, 200];

  for (let i = 0; i < count; i++) {
    dots.push({
      x:      Math.random() * w,
      y:      Math.random() * h,
      // extra-small: 0.5–1.3 px radius
      size:   0.5 + Math.random() * 0.8,
      // slow independent drift speed
      vx:     (Math.random() - 0.5) * 0.08,
      vy:     (Math.random() - 0.5) * 0.06 - 0.025, // slight upward bias
      // base alpha low so they look delicate
      alpha:  0.18 + Math.random() * 0.42,
      // each dot twinkles at its own phase
      phase:  Math.random() * Math.PI * 2,
      speed:  0.0008 + Math.random() * 0.0012,
      r, g, b,
    });
  }
  return dots;
}

function RoomSceneImage({ roomId }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Size canvas to match its CSS size
    const rect = canvas.getBoundingClientRect();
    const DPR  = Math.min(window.devicePixelRatio || 1, 2);
    const W    = rect.width  || 400;
    const H    = rect.height || 280;

    canvas.width  = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width  = '100%';
    canvas.style.height = '100%';

    const ctx = canvas.getContext('2d');
    ctx.scale(DPR, DPR);

    const colorRgb = ROOM_DOT_COLOR[roomId];
    const dots     = buildDots(W, H, colorRgb);
    const reduced  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Grain texture (pre-rendered once into an offscreen canvas) ---
    const grainSize = 128; // tile size
    const grainOff  = document.createElement('canvas');
    grainOff.width  = grainSize;
    grainOff.height = grainSize;
    const gCtx = grainOff.getContext('2d');
    const imgData = gCtx.createImageData(grainSize, grainSize);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      imgData.data[i]     = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v;
      imgData.data[i + 3] = (Math.random() * 28 + 4) | 0; // very low alpha
    }
    gCtx.putImageData(imgData, 0, 0);

    let t = 0;
    let last = performance.now();

    function draw(now) {
      const dt = now - last;
      last = now;
      if (!reduced) t += dt;

      ctx.clearRect(0, 0, W, H);

      // --- Grain overlay (tiled) ---
      // Use 'overlay' blend so grain interacts with underlying image
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.055;
      for (let gx = 0; gx < W; gx += grainSize) {
        for (let gy = 0; gy < H; gy += grainSize) {
          ctx.drawImage(grainOff, gx, gy);
        }
      }
      ctx.restore();

      // --- Floating dots ---
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (const d of dots) {
        // gentle twinkle
        const twinkle = 0.55 + 0.45 * Math.sin(t * d.speed + d.phase);
        const alpha   = d.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${d.r},${d.g},${d.b},${alpha.toFixed(3)})`;
        ctx.fill();

        if (!reduced) {
          // drift
          d.x += d.vx;
          d.y += d.vy;
          // wrap around so dots never disappear
          if (d.x < -2)   d.x = W + 2;
          if (d.x > W + 2) d.x = -2;
          if (d.y < -2)   d.y = H + 2;
          if (d.y > H + 2) d.y = -2;
        }
      }

      ctx.restore();

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [roomId]);

  const imgSrc = ROOM_IMAGES[roomId];

  return (
    <>
      {/* Background photo */}
      <img
        src={imgSrc}
        alt=""
        aria-hidden="true"
        style={{
          position:   'absolute',
          inset:      0,
          width:      '100%',
          height:     '100%',
          objectFit:  'cover',
          objectPosition: 'center',
          display:    'block',
          userSelect: 'none',
          pointerEvents: 'none',
        }}
        loading="lazy"
        draggable={false}
      />

      {/* Grain + floating dots canvas on top */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position:   'absolute',
          inset:      0,
          width:      '100%',
          height:     '100%',
          display:    'block',
          pointerEvents: 'none',
        }}
      />
    </>
  );
}

RoomSceneImage.propTypes = {
  roomId: PropTypes.oneOf(['dark', 'fantasy', 'philo']).isRequired,
};

export default RoomSceneImage;
