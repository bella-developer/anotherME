import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import PageTransition from '../components/PageTransition';
import LoadingSpinner from '../components/LoadingSpinner';
import { fetchCircles } from '../services/circleService';
import { usePageTitle } from '../hooks/usePageTitle';

// Room accent config
const roomAccent = {
  dark: { 
    color: '#DC2626',
    colorRGB: '220, 38, 38',
    bg: 'rgba(220, 38, 38, 0.12)', 
    glow: 'rgba(220, 38, 38, 0.3)', 
    label: 'Dark',
    filterBg: 'rgba(220, 38, 38, 0.18)',
    filterBorder: 'rgba(220, 38, 38, 0.6)',
  },
  fantasy: { 
    color: '#F97316',
    colorRGB: '249, 115, 22',
    bg: 'rgba(249, 115, 22, 0.12)',  
    glow: 'rgba(249, 115, 22, 0.3)',  
    label: 'Fantasy',
    filterBg: 'rgba(249, 115, 22, 0.18)',
    filterBorder: 'rgba(249, 115, 22, 0.6)',
  },
  philo: { 
    color: '#6366F1',
    colorRGB: '99, 102, 241',
    bg: 'rgba(99, 102, 241, 0.12)', 
    glow: 'rgba(99, 102, 241, 0.3)', 
    label: 'Philo',
    filterBg: 'rgba(99, 102, 241, 0.18)',
    filterBorder: 'rgba(99, 102, 241, 0.6)',
  },
};

// Live = last message within 60 min; active = any messages at all
const LIVE_WINDOW_MS = 60 * 60 * 1000;

function getCircleActivity(circle) {
  const count = circle.commentCount || 0;
  if (!circle.lastActivityAt && count === 0) return null; // no activity at all
  const isLive = circle.lastActivityAt
    && (Date.now() - new Date(circle.lastActivityAt).getTime() < LIVE_WINDOW_MS);
  if (isLive) return 'live';
  if (count > 0) return 'active';
  return null;
}

function CircleCard({ circle, onClick }) {
  const [hovered, setHovered] = useState(false);
  const accent = roomAccent[circle.room] || { 
    color: 'rgba(255,255,255,0.4)', 
    colorRGB: '255, 255, 255',
    bg: 'rgba(255,255,255,0.04)', 
    glow: 'rgba(255,255,255,0.06)', 
    label: circle.room,
  };

  const activity = getCircleActivity(circle);
  const showDot = activity !== null;
  const isLive = activity === 'live';
  const dotTitle = isLive
    ? 'Recent conversation — jump in'
    : 'Has conversations — jump in';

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
      style={{ padding: '20px', transition: 'all 0.35s ease' }}
    >
      {/* Circular avatar */}
      <div className="relative mb-4" style={{ width: '120px', height: '120px' }}>

        {/* ── Pulsing green ring on the circle itself ── */}
        {showDot && (
          <div
            aria-hidden="true"
            title={dotTitle}
            className="absolute rounded-full pointer-events-none"
            style={{
              inset: '-6px',
              border: `2px solid ${isLive ? '#22C55E' : '#16A34A'}`,
              boxShadow: isLive
                ? '0 0 16px rgba(34,197,94,0.7), 0 0 32px rgba(34,197,94,0.3)'
                : '0 0 10px rgba(22,163,74,0.5)',
              animation: 'blinkGreen 1.4s ease-in-out infinite',
              borderRadius: '50%',
            }}
          />
        )}

        {/* Stable circular border */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: `2px solid rgba(${accent.colorRGB}, 0.3)`,
            boxShadow: `inset 0 0 20px rgba(${accent.colorRGB}, 0.1), 0 0 15px rgba(${accent.colorRGB}, 0.2)`,
          }}
        />

        {/* Rotating energy arc */}
        <div className="absolute inset-0" style={{ animation: 'spinCircle 20s linear infinite' }}>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 120 120"
            style={{ filter: `drop-shadow(0 0 8px ${accent.color})` }}>
            <defs>
              <linearGradient id={`arc-grad-${circle.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={accent.color} stopOpacity="0" />
                <stop offset="50%" stopColor={accent.color} stopOpacity="1" />
                <stop offset="100%" stopColor={accent.color} stopOpacity="0" />
              </linearGradient>
              <filter id={`arc-glow-${circle.id}`}>
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <path d="M 60,5 A 55,55 0 0,1 115,60" fill="none"
              stroke={`url(#arc-grad-${circle.id})`} strokeWidth="3" strokeLinecap="round"
              filter={`url(#arc-glow-${circle.id})`} style={{ mixBlendMode: 'screen' }} />
            <circle cx="87" cy="33" r="3" fill={accent.color}
              filter={`url(#arc-glow-${circle.id})`} style={{ mixBlendMode: 'screen' }}>
              <animate attributeName="r" values="3; 4; 3" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        {/* Counter-rotating secondary arc */}
        <div className="absolute inset-0" style={{ animation: 'spinCircleReverse 15s linear infinite' }}>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 120 120"
            style={{ filter: `drop-shadow(0 0 6px ${accent.color})`, opacity: 0.6 }}>
            <path d="M 115,60 A 55,55 0 0,1 87,87" fill="none"
              stroke={accent.color} strokeWidth="1.5" strokeLinecap="round"
              style={{ mixBlendMode: 'screen' }} />
          </svg>
        </div>

        {/* Orbital particles */}
        <div className="absolute inset-0" style={{ animation: 'spinCircle 25s linear infinite' }}>
          {[0, 90, 180, 270].map((angle, i) => (
            <div key={i} className="absolute" style={{
              width: '3px', height: '3px', borderRadius: '50%',
              background: accent.color, boxShadow: `0 0 6px ${accent.color}`,
              top: '50%', left: '50%',
              transform: `rotate(${angle}deg) translateX(55px) translateY(-50%)`,
              opacity: 0.7, mixBlendMode: 'screen',
            }} />
          ))}
        </div>

        {/* Inner circle name */}
        <div className="absolute inset-0 rounded-full flex items-center justify-center"
          style={{
            margin: '8px', background: 'rgba(0,0,0,0.85)',
            boxShadow: `inset 0 0 15px rgba(${accent.colorRGB}, 0.1)`,
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
            transition: 'all 0.5s ease', padding: '12px', overflow: 'hidden',
          }}>
          <span className="font-light text-center leading-tight font-sans" style={{
            fontSize: circleName.length > 15 ? '9px' : circleName.length > 10 ? '11px' : '13px',
            color: accent.color,
            textShadow: `0 0 12px rgba(${accent.colorRGB}, 0.6)`,
            letterSpacing: '0.05em', wordBreak: 'break-word', maxWidth: '100%',
            display: '-webkit-box', WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {circleName}
          </span>
        </div>

        {/* Room badge — always room-colored */}
        {circle.room && (
          <div className="absolute -top-1 -right-1 px-2 py-0.5 text-[8px] tracking-[0.2em] uppercase font-mono font-bold rounded-full"
            style={{
              background: `rgba(${accent.colorRGB}, 0.18)`,
              border: `1px solid rgba(${accent.colorRGB}, 0.65)`,
              color: accent.color,
              boxShadow: `0 0 10px rgba(${accent.colorRGB}, 0.4)`,
              textShadow: `0 0 8px rgba(${accent.colorRGB}, 0.8)`,
            }}>
            {accent.label}
          </div>
        )}

        {/* Green dot indicator — sits at bottom-left of the circle */}
        {showDot && (
          <div title={dotTitle}
            className="absolute flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono"
            style={{
              bottom: '-2px', left: '-2px',
              background: 'rgba(0,0,0,0.88)',
              border: '1px solid rgba(34,197,94,0.5)',
              boxShadow: '0 0 10px rgba(34,197,94,0.4)',
            }}>
            {/* The blinking dot */}
            <span className="rounded-full" style={{
              width: '6px', height: '6px',
              backgroundColor: '#22C55E',
              boxShadow: '0 0 8px #22C55E, 0 0 16px rgba(34,197,94,0.6)',
              animation: 'blinkGreen 1.4s ease-in-out infinite',
              flexShrink: 0,
            }} />
            <span className="text-[7px] tracking-[0.16em] uppercase font-bold"
              style={{ color: '#4ADE80' }}>
              {isLive ? 'live' : 'active'}
            </span>
          </div>
        )}
      </div>

      {/* Description */}
      <p className="text-[10px] leading-relaxed mb-3 text-center transition-colors duration-300 line-clamp-2 font-sans"
        style={{ color: hovered ? '#c9d1d9' : '#8b949e', maxWidth: '200px' }}>
        {circleDesc}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <span className="text-[9px] tracking-[0.12em] font-mono transition-colors duration-300"
          style={{ color: hovered ? '#c9d1d9' : '#8b949e' }}>
          {(circle.activeUserCount || 0) === 1
            ? '1 soul'
            : `${(circle.activeUserCount || 0).toLocaleString()} souls`}
        </span>
        {(circle.commentCount || 0) > 0 && (
          <span className="text-[9px] tracking-[0.12em] font-mono"
            style={{ color: showDot ? '#4ADE80' : '#8b949e' }}>
            · {circle.commentCount.toLocaleString()} {circle.commentCount === 1 ? 'msg' : 'msgs'}
          </span>
        )}
        <span className="text-[9px] font-mono transition-all duration-300"
          style={{ color: hovered ? accent.color : '#8b949e', transform: hovered ? 'translateX(2px)' : 'translateX(0)' }}>
          →
        </span>
      </div>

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
          50% { opacity: 0.1; }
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
    { value: 'all', label: 'All', color: 'rgba(255,255,255,0.85)', border: 'rgba(255,255,255,0.3)', bg: 'rgba(255,255,255,0.08)' },
    { value: 'philo', label: 'Philo', color: roomAccent.philo.color, border: roomAccent.philo.filterBorder, bg: roomAccent.philo.filterBg },
    { value: 'fantasy', label: 'Fantasy', color: roomAccent.fantasy.color, border: roomAccent.fantasy.filterBorder, bg: roomAccent.fantasy.filterBg },
    { value: 'dark', label: 'Dark', color: roomAccent.dark.color, border: roomAccent.dark.filterBorder, bg: roomAccent.dark.filterBg },
  ];

  const visible = filter === 'all' ? circles : circles.filter(c => c.room === filter);

  // Sort: live first, then active, then the rest
  const ranked = [...visible].sort((a, b) => {
    const rank = (c) => {
      const act = getCircleActivity(c);
      if (act === 'live') return 2;
      if (act === 'active') return 1;
      return 0;
    };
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
        {/* Solid dark backdrop */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0"
          style={{ backgroundColor: 'rgba(4, 4, 10, 0.93)' }} />

        <div className="relative z-10 max-w-5xl mx-auto py-12 px-4">

          {/* Header */}
          <div className="mb-10">
            <div className="w-8 h-px mb-6"
              style={{ background: 'linear-gradient(to right, rgba(255,255,255,0.4), transparent)' }} />
            <h1 className="text-3xl font-light tracking-[0.2em] uppercase mb-3" style={{ color: '#ffffff' }}>
              Circles
            </h1>
            <p className="text-[11px] tracking-[0.12em]" style={{ color: '#8b949e' }}>
              Quietly explore the unspoken thoughts of the collective.
            </p>
          </div>

          {/* Filter row — room-colored bold buttons */}
          <div className="flex gap-2 mb-10 flex-wrap">
            {filters.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className="px-4 py-1.5 text-[10px] tracking-[0.2em] uppercase font-bold font-mono transition-all duration-200"
                  style={{
                    borderRadius: '4px',
                    background: active ? f.bg : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${active ? f.border : 'rgba(255,255,255,0.08)'}`,
                    color: active ? f.color : '#6b7280',
                    boxShadow: active ? `0 0 12px ${f.bg}, 0 0 0 1px ${f.border}` : 'none',
                    textShadow: active ? `0 0 10px ${f.color}` : 'none',
                    transform: active ? 'scale(1.04)' : 'scale(1)',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Grid */}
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

          {/* Legend — small and subtle at bottom */}
          <div className="mt-14 flex items-center gap-2 opacity-50">
            <span className="rounded-full flex-shrink-0" style={{
              width: '7px', height: '7px',
              backgroundColor: '#22C55E',
              boxShadow: '0 0 8px #22C55E',
              animation: 'blinkGreenPage 1.4s ease-in-out infinite',
              display: 'inline-block',
            }} />
            <p className="text-[8px] tracking-[0.14em] font-mono" style={{ color: '#8b949e' }}>
              green ring & dot = active or live conversation
            </p>
          </div>

          <style>{`
            @keyframes blinkGreenPage {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.1; }
            }
          `}</style>
        </div>
      </Layout>
    </PageTransition>
  );
}

export default Circles;
