import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

/**
 * RoomDottedMotion
 *
 * Renders an animated dot-mesh web with a black-hole void at the center.
 * Each room gets its own accent colour for the halo that radiates from the void edge.
 *
 * Visual anatomy (matches the reference image):
 *   • A dense field of small dots arranged in a polar/radial grid
 *   • Dots rotate slowly around the center
 *   • A perfectly dark circular void at the center (no dots inside it)
 *   • A glowing halo ring on the void's edge in the room accent colour
 *   • Dots closest to the hole edge pulse gently, as if drawn inward
 */

const ROOM_COLORS = {
  dark:    { accent: '#DC2626', rgb: [220, 38, 38]  },
  fantasy: { accent: '#FF7A1A', rgb: [255, 122, 26] },
  philo:   { accent: '#7B61FF', rgb: [123, 97, 255] },
};

function RoomDottedMotion({ roomId, width = 400, height = 280 }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = width  * DPR;
    canvas.height = height * DPR;
    canvas.style.width  = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(DPR, DPR);

    const cx = width  / 2;
    const cy = height / 2;
    const holeR   = Math.min(width, height) * 0.145; // black-hole radius
    const outerR  = Math.hypot(width, height) * 0.62; // how far dots extend

    const color = ROOM_COLORS[roomId] || ROOM_COLORS.dark;
    const [r, g, b] = color.rgb;

    // Build dot field: rings of dots in polar coordinates
    const dots = [];
    const RINGS = 28;
    for (let ring = 1; ring <= RINGS; ring++) {
      // radius grows non-linearly so inner rings are denser
      const radius = holeR + (outerR - holeR) * Math.pow(ring / RINGS, 0.72);
      const circumference = 2 * Math.PI * radius;
      // Target ~1 dot every 11px around the ring
      const count = Math.max(6, Math.round(circumference / 11));
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        // vary dot size by distance from hole
        const proximity = 1 - Math.min(1, (radius - holeR) / (outerR - holeR));
        const dotR = 0.9 + proximity * 1.2 + Math.random() * 0.5;
        // base opacity: brighter near hole edge, fades at extremes
        const baseOpacity = 0.18 + proximity * 0.55 + Math.random() * 0.08;
        dots.push({ angle, radius, dotR, baseOpacity });
      }
    }

    let t = 0;
    const SPEED = 0.00028; // radians per ms
    let lastTime = performance.now();

    // Reduce motion check
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function draw(now) {
      const dt = now - lastTime;
      lastTime = now;
      if (!reduced) t += dt * SPEED;

      ctx.clearRect(0, 0, width, height);

      // Draw dots
      for (const d of dots) {
        const angle = d.angle + t;
        const x = cx + Math.cos(angle) * d.radius;
        const y = cy + Math.sin(angle) * d.radius;

        // Pulsing opacity for dots near the void edge (proximity > 0.7)
        let opacity = d.baseOpacity;
        const proximity = 1 - Math.min(1, (d.radius - holeR) / (outerR - holeR));
        if (proximity > 0.68) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 320 + d.angle * 3.1);
          opacity = d.baseOpacity * (0.65 + 0.55 * pulse);
        }

        // Dots use the accent colour blended with white; outer dots near-white
        const blend = proximity; // 1 = accent, 0 = white
        const dr = Math.round(r * blend + 255 * (1 - blend));
        const dg = Math.round(g * blend + 255 * (1 - blend));
        const db_ = Math.round(b * blend + 255 * (1 - blend));

        ctx.beginPath();
        ctx.arc(x, y, d.dotR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dr},${dg},${db_},${Math.min(1, opacity)})`;
        ctx.fill();
      }

      // Black hole void — solid black circle, no dots inside
      ctx.beginPath();
      ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();

      // Halo ring on the void edge
      const haloWidth = holeR * 0.28;
      const haloGrad = ctx.createRadialGradient(cx, cy, holeR - haloWidth, cx, cy, holeR + haloWidth * 0.6);
      const haloPulse = reduced ? 0.72 : 0.6 + 0.18 * Math.sin(t * 190);
      haloGrad.addColorStop(0,   `rgba(0,0,0,0)`);
      haloGrad.addColorStop(0.4, `rgba(${r},${g},${b},${(haloPulse * 0.55).toFixed(3)})`);
      haloGrad.addColorStop(0.72,`rgba(${r},${g},${b},${(haloPulse * 0.88).toFixed(3)})`);
      haloGrad.addColorStop(1,   `rgba(${r},${g},${b},0)`);

      ctx.beginPath();
      ctx.arc(cx, cy, holeR + haloWidth * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = haloGrad;
      ctx.fill();

      // Re-stamp black center so halo never bleeds inside
      ctx.beginPath();
      ctx.arc(cx, cy, holeR * 0.86, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [roomId, width, height]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        display: 'block',
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  );
}

RoomDottedMotion.propTypes = {
  roomId: PropTypes.oneOf(['dark', 'fantasy', 'philo']).isRequired,
  width:  PropTypes.number,
  height: PropTypes.number,
};

export default RoomDottedMotion;
