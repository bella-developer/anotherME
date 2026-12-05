import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import PageTransition from '../components/PageTransition';
import LoadingSpinner from '../components/LoadingSpinner';
import { fetchCircles } from '../services/circleService';
import { usePageTitle } from '../hooks/usePageTitle';

// Room accent config with energy ring colors matching Home page
const roomAccent = {
  dark: { 
    color: '#DC2626', // Blood Red
    colorRGB: '220, 38, 38',
    bg: 'rgba(220, 38, 38, 0.05)', 
    glow: 'rgba(220, 38, 38, 0.3)', 
    label: 'Dark' 
  },
  fantasy: { 
    color: '#F97316', // Orange
    colorRGB: '249, 115, 22',
    bg: 'rgba(249, 115, 22, 0.05)',  
    glow: 'rgba(249, 115, 22, 0.3)',  
    label: 'Fantasy' 
  },
  philo: { 
    color: '#6366F1', // Indigo
    colorRGB: '99, 102, 241',
    bg: 'rgba(99, 102, 241, 0.05)', 
    glow: 'rgba(99, 102, 241, 0.3)', 
    label: 'Philo' 
  },
};

// A circle counts as "live" if its most recent message is newer than this
const LIVE_WINDOW_MS = 15 * 60 * 1000;
// A circle counts as "popular" if it has at least this many messages
const POPULAR_THRESHOLD = 10;

function isCircleLive(circle) {
  if (!circle.lastActivityAt) return false;
  return Date.now() - new Date(circle.lastActivityAt).getTime() < LIVE_WINDOW_MS;
}

function isCirclePopular(circle) {
  return (circle.commentCount || 0) >= POPULAR_THRESHOLD;
}

function CircleCard({ circle, onClick }) {
  const [hovered, setHovered] = useState(false);
  const accent = roomAccent[circle.room] || { 
    color: 'rgba(255,255,255,0.4)', 
    colorRGB: '255, 255, 255',
    bg: 'rgba(255,255,255,0.04)', 
    glow: 'rgba(255,255,255,0.06)', 
    label: circle.room 
  };

  const live = isCircleLive(circle);
  const popular = isCirclePopular(circle);
  const showGreenPulse = live || popular;
  const pulseTitle = live
    ? 'Recent conversation — jump in'
    : 'Popular circle — lots of conversations';

  const circleName = (circle.name || '').replace(/darker thoughta/gi, 'Darker Thoughts');
  const circleDesc = (circle.description || '').replace(/darker thoughta/gi, 'Darker thoughts');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative cursor-pointer outline-none flex flex-col items-center"
      style={{
        padding: '20px',
        transition: 'all 0.35s ease',
      }}
    >
      {/* Circular avatar with stable border and rotating energy arcs */}
      <div className="relative mb-4" style={{ width: '120px', height: '120px' }}>

        {/* Blinking green ring for circles with recent / popular conversations */}
        {showGreenPulse && (
          <div
            aria-hidden="true"
            title={pulseTitle}
            className="absolute rounded-full pointer-events-none"
            style={{
              inset: '-5px',
              border: '2px solid #22C55E',
              boxShadow: '0 0 14px rgba(34, 197, 94, 0.55), inset 0 0 10px rgba(34, 197, 94, 0.25)',
              animation: 'blinkGreen 1.6s ease-in-out infinite',
            }}
          />
        )}

        {/* Stable circular border */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: `2px solid rgba(${accent.colorRGB}, 0.3)`,
            boxShadow: `
              inset 0 0 20px rgba(${accent.colorRGB}, 0.1),
              0 0 15px rgba(${accent.colorRGB}, 0.2)
            `,
          }}
        />

        {/* Rotating energy arc */}
        <div
          className="absolute inset-0"
          style={{
            animation: 'spinCircle 20s linear infinite',
          }}
        >
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 120 120"
            style={{
              filter: `drop-shadow(0 0 8px ${accent.color})`,
            }}
          >
            <defs>
              <linearGradient id={`arc-grad-${circle.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={accent.color} stopOpacity="0" />
                <stop offset="50%" stopColor={accent.color} stopOpacity="1" />
                <stop offset="100%" stopColor={accent.color} stopOpacity="0" />
              </linearGradient>
              
              <filter id={`arc-glow-${circle.id}`}>
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            {/* Main arc (90 degrees) */}
            <path
              d="M 60,5 A 55,55 0 0,1 115,60"
              fill="none"
              stroke={`url(#arc-grad-${circle.id})`}
              strokeWidth="3"
              strokeLinecap="round"
              filter={`url(#arc-glow-${circle.id})`}
              style={{ mixBlendMode: 'screen' }}
            />
            
            {/* Bright spot */}
            <circle
              cx="87"
              cy="33"
              r="3"
              fill={accent.color}
              filter={`url(#arc-glow-${circle.id})`}
              style={{ mixBlendMode: 'screen' }}
            >
              <animate
                attributeName="r"
                values="3; 4; 3"
                dur="2s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
        </div>

        {/* Counter-rotating secondary arc */}
        <div
          className="absolute inset-0"
          style={{
            animation: 'spinCircleReverse 15s linear infinite',
          }}
        >
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 120 120"
            style={{
              filter: `drop-shadow(0 0 6px ${accent.color})`,
              opacity: 0.6,
            }}
          >
            <path
              d="M 115,60 A 55,55 0 0,1 87,87"
              fill="none"
              stroke={accent.color}
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ mixBlendMode: 'screen' }}
            />
          </svg>
        </div>

        {/* Orbital particles */}
        <div
          className="absolute inset-0"
          style={{
            animation: 'spinCircle 25s linear infinite',
          }}
        >
          {[0, 90, 180, 270].map((angle, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                width: '3px',
                height: '3px',
                borderRadius: '50%',
                background: accent.color,
                boxShadow: `0 0 6px ${accent.color}`,
                top: '50%',
                left: '50%',
                transform: `rotate(${angle}deg) translateX(55px) translateY(-50%)`,
                opacity: 0.7,
                mixBlendMode: 'screen',
              }}
            />
          ))}
        </div>

        {/* Inner circle with full circle name */}
        <div
          className="absolute inset-0 rounded-full flex items-center justify-center"
          style={{
            margin: '8px',
            background: 'rgba(0, 0, 0, 0.85)',
            boxShadow: `
              inset 0 0 15px rgba(${accent.colorRGB}, 0.1)
            `,
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
            transition: 'all 0.5s ease',
            padding: '12px',
            overflow: 'hidden',
          }}
        >
          <span
            className="font-light text-center leading-tight font-sans"
            style={{
              fontSize: circleName.length > 15 ? '9px' : circleName.length > 10 ? '11px' : '13px',
              color: accent.color,
              textShadow: `0 0 12px rgba(${accent.colorRGB}, 0.6)`,
              letterSpacing: '0.05em',
              wordBreak: 'break-word',
              maxWidth: '100%',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {circleName}
          </span>
        </div>

        {/* Room badge */}
        {circle.room && (
          <div
            className="absolute -top-1 -right-1 px-2 py-0.5 text-[8px] tracking-[0.2em] uppercase font-mono rounded-full"
            style={{
              background: hovered ? accent.bg : 'rgba(0,0,0,0.8)',
              border: `1px solid rgba(${accent.colorRGB}, ${hovered ? 0.5 : 0.3})`,
              color: accent.color,
              boxShadow: `0 0 8px rgba(${accent.colorRGB}, ${hovered ? 0.4 : 0.2})`,
              transition: 'all 0.3s ease',
            }}
          >
            {accent.label}
          </div>
        )}

        {/* Green live indicator */}
        {showGreenPulse && (
          <div
            title={pulseTitle}
            className="absolute -bottom-1 -left-1 flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono"
            style={{
              background: 'rgba(0,0,0,0.85)',
              border: '1px solid rgba(34, 197, 94, 0.45)',
              boxShadow: '0 0 8px rgba(34, 197, 94, 0.35)',
            }}
          >
            <span
              className="rounded-full"
              style={{
                width: '5px',
                height: '5px',
                backgroundColor: '#22C55E',
                boxShadow: '0 0 6px #22C55E',
                animation: 'blinkGreen 1.6s ease-in-out infinite',
              }}
            />
            <span className="text-[7px] tracking-[0.18em] uppercase" style={{ color: '#4ADE80' }}>
              {live ? 'live' : 'active'}
            </span>
          </div>
        )}
      </div>

      {/* Description */}
      <p
        className="text-[10px] leading-relaxed mb-3 text-center transition-colors duration-300 line-clamp-2 font-sans"
        style={{ 
          color: hovered ? '#c9d1d9' : '#8b949e',
          maxWidth: '200px',
        }}
      >
        {circleDesc}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-2">
        <span
          className="text-[9px] tracking-[0.12em] font-mono transition-colors duration-300"
          style={{ color: hovered ? '#c9d1d9' : '#8b949e' }}
        >
          {(circle.activeUserCount || 0) === 1
            ? '1 soul'
            : `${(circle.activeUserCount || 0).toLocaleString()} souls`}
        </span>
        {(circle.commentCount || 0) > 0 && (
          <span
            className="text-[9px] tracking-[0.12em] font-mono transition-colors duration-300"
            style={{ color: showGreenPulse ? '#4ADE80' : (hovered ? '#c9d1d9' : '#8b949e') }}
          >
            · {circle.commentCount.toLocaleString()} {(circle.commentCount || 0) === 1 ? 'msg' : 'msgs'}
          </span>
        )}
        <span
          className="text-[9px] font-mono transition-all duration-300"
          style={{
            color: hovered ? accent.color : '#8b949e',
            transform: hovered ? 'translateX(2px)' : 'translateX(0)',
          }}
        >
          →
        </span>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes spinCircle {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spinCircleReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes blinkGreen {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.15; }
        }
      `}</style>
    </div>
  );
}

function Circles() {
  usePageTitle('Circles');
  const navigate = useNavigate();
  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadCircles = async () => {
    try {
      const data = await fetchCircles();
      setCircles(data.circles);
    } catch (err) {
      console.error('Failed to load circles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCircles(); }, []);

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'philo', label: 'Philo' },
    { value: 'fantasy', label: 'Fantasy' },
    { value: 'dark', label: 'Dark' },
  ];

  const visible = filter === 'all' ? circles : circles.filter(c => c.room === filter);

  // Sort: live (recent activity) first, then popular, then the rest
  const ranked = [...visible].sort((a, b) => {
    const rank = (c) => (isCircleLive(c) ? 2 : 0) + (isCirclePopular(c) ? 1 : 0);
    return rank(b) - rank(a);
  });

  if (loading) {
    return (
      <PageTransition>
        <Layout>
          <div className="flex items-center justify-center min-h-screen">
            <LoadingSpinner />
          </div>
        </Layout>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <Layout leftSidebar={null} rightSidebar={null}>
        {/* Opaque dark backdrop — keeps the circles list readable over the cosmic background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{ backgroundColor: 'rgba(4, 4, 10, 0.92)' }}
        />

        <div className="relative z-10 max-w-5xl mx-auto py-12 px-4">

          {/* Header */}
          <div className="mb-12">
            <div className="w-8 h-px mb-6" style={{ background: 'linear-gradient(to right, rgba(255,255,255,0.4), transparent)' }} />
            <h1 className="text-3xl font-light tracking-[0.2em] uppercase mb-3" style={{ color: '#ffffff' }}>
              Circles
            </h1>
            <p className="text-[11px] tracking-[0.12em]" style={{ color: '#8b949e' }}>
              Quietly explore the unspoken thoughts of the collective.
            </p>
          </div>

          {/* Filter row */}
          <div className="flex gap-2 mb-10 flex-wrap">
            {filters.map((f) => {
              const acc = f.value !== 'all' ? roomAccent[f.value] : null;
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className="px-4 py-1.5 text-[10px] tracking-[0.18em] uppercase transition-all duration-200"
                  style={{
                    borderRadius: '2px',
                    background: active 
                      ? (acc ? acc.bg : 'rgba(255,255,255,0.06)') 
                      : 'rgba(255,255,255,0.025)',
                    boxShadow: active
                      ? `0 0 0 1px ${acc ? acc.color + '44' : 'rgba(255,255,255,0.2)'}`
                      : '0 0 0 1px rgba(255,255,255,0.07)',
                    color: active 
                      ? (acc ? acc.color : '#ffffff') 
                      : '#8b949e',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Grid - adjusted for circular cards */}
          {visible.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-sm tracking-wide" style={{ color: '#8b949e' }}>No circles found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {ranked.map((circle) => (
                <CircleCard
                  key={circle.id}
                  circle={circle}
                  onClick={() => navigate(`/circles/${circle.id}`)}
                />
              ))}
            </div>
          )}

          {/* Legend */}
          <div className="mt-12 flex items-center gap-2">
            <span
              className="rounded-full"
              style={{
                width: '6px',
                height: '6px',
                backgroundColor: '#22C55E',
                boxShadow: '0 0 6px #22C55E',
                animation: 'blinkGreen 1.6s ease-in-out infinite',
              }}
            />
            <p className="text-[9px] tracking-[0.14em] font-mono" style={{ color: '#8b949e' }}>
              green pulse = recent or busy conversation · jump in
            </p>
          </div>

          <style>{`
            @keyframes blinkGreen {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.15; }
            }
          `}</style>
        </div>
      </Layout>
    </PageTransition>
  );
}

export default Circles;
