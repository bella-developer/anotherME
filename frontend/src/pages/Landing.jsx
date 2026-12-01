import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import EsoLogo from '../components/EsoLogo';
import { usePageTitle } from '../hooks/usePageTitle';
import CinematicHero from '../components/CinematicHero';

// ESO Landing Page - Updated with Premium Scroll Hero
function Landing() {
  usePageTitle('');
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const rooms = [
    {
      id: 'dark',
      title: 'Dark Room',
      tags: 'Confession · Regret · Dark',
      color: '#DC2626',
      rgb: '220, 38, 38',
      path: '/rooms/dark',
      img: 'https://res.cloudinary.com/dbtm7etag/image/upload/v1792502428/converted_twbyo4.gif',
    },
    {
      id: 'fantasy',
      title: 'Fantasy Room',
      tags: 'Creative · Daydream · Vibe',
      color: '#FF7A1A',
      rgb: '255, 122, 26',
      path: '/rooms/fantasy',
      img: 'https://res.cloudinary.com/dbtm7etag/image/upload/v1792502433/converted_1_ik5xbs.gif',
    },
    {
      id: 'philo',
      title: 'Philo Room',
      tags: 'Spiritual · Shadow · Deep',
      color: '#7B61FF',
      rgb: '123, 97, 255',
      path: '/rooms/philo',
      img: 'https://res.cloudinary.com/dbtm7etag/image/upload/v1792502429/converted_2_neetec.gif',
    },
  ];

  const circlePillars = [
    { label: 'Topics', value: 'Up to 3 active threads per circle' },
    { label: 'Dialogue', value: 'Back-and-forth threaded replies' },
    { label: 'Signals', value: 'Resonate & Echo reactions' },
  ];

  const sanctuaryPillars = [
    {
      num: '01',
      title: '3-Letter Identity',
      desc: 'Pseudonymous presence in every conversation.',
    },
    {
      num: '02',
      title: 'Personal Vault',
      desc: 'Save meaningful reflections privately.',
    },
    {
      num: '03',
      title: 'Zero Feeds',
      desc: 'Chronological rooms without follower noise.',
    },
  ];

  return (
    <div className="min-h-screen text-white overflow-x-hidden bg-transparent">

      {/* NAVIGATION - Minimal Obsidian Architectural Rail */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="fixed top-0 left-0 right-0 transition-all"
        style={{
          zIndex: 50,
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: isScrolled ? 'rgba(6, 6, 10, 0.94)' : 'rgba(7, 7, 11, 0.72)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
          boxShadow: isScrolled ? '0 10px 32px rgba(0, 0, 0, 0.55)' : 'none',
          transitionDuration: 'var(--duration-slow)',
        }}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 py-3 relative" role="navigation" aria-label="Main navigation">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded transition-opacity hover:opacity-90">
                <EsoLogo className="h-8 sm:h-9 w-auto" />
              </Link>
              <span className="hidden md:block h-4 w-px bg-white/[0.08]" aria-hidden="true" />
            </div>

            {/* Center Navigation */}
            <div className="flex items-center gap-5 sm:gap-8 lg:gap-12 text-[11px] tracking-[0.22em] uppercase flex-1 justify-center font-mono">
              <a
                href="#explore"
                className="relative py-1 text-white/75 hover:text-[#FAF6F0] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white/50 after:to-transparent after:opacity-0 hover:after:opacity-100 after:transition-opacity"
              >
                Explore
              </a>
              <Link
                to="/community"
                className="relative py-1 text-white/55 hover:text-[#FAF6F0] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-gradient-to-r after:from-transparent after:via-white/50 after:to-transparent after:opacity-0 hover:after:opacity-100 after:transition-opacity"
              >
                Community
              </Link>
            </div>

            {/* Auth Actions */}
            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0 font-mono">
              <span className="hidden sm:block h-4 w-px bg-white/[0.08]" aria-hidden="true" />
              <Link
                to="/login"
                className="hidden sm:inline-block px-3 lg:px-4 py-1.5 text-[11px] tracking-[0.2em] uppercase text-white/65 hover:text-[#FAF6F0] transition-colors duration-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 text-[11px] transition-all duration-300 tracking-[0.2em] uppercase rounded-full join-button hover:brightness-110"
                style={{
                  background: 'linear-gradient(135deg, rgba(219, 118, 46, 0.28) 0%, rgba(18, 13, 12, 0.94) 100%)',
                  color: '#FAF6F0',
                  border: '1px solid rgba(219, 118, 46, 0.58)',
                  boxShadow: '0 0 20px rgba(219, 118, 46, 0.22), inset 0 1px 0 rgba(255, 195, 140, 0.16)',
                }}
              >
                <UserPlus className="w-3.5 h-3.5 text-[#FF7A1A]" strokeWidth={2} />
                <span>Join</span>
              </Link>
            </div>
          </div>
        </nav>
      </motion.header>

      {/* CINEMATIC HERO */}
      <CinematicHero />

      {/* SLIDING TEXT MARQUEE */}
      <section
        id="explore"
        className="relative z-10 py-16 sm:py-20 overflow-hidden"
        style={{ background: 'transparent' }}
      >
        <style>{`
          @keyframes slideLeft {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
          .slide-track {
            animation: slideLeft 75s linear infinite;
            display: flex;
            width: max-content;
          }
          .slide-track:hover {
            animation-play-state: paused;
          }
        `}</style>

        <div className="slide-track relative z-10">
          {[...Array(2)].map((_, setIndex) => (
            <div key={setIndex} className="flex items-center gap-14 px-7">
              {[
                'Dark Room',
                'Fantasy Room',
                'Philo Room',
                'Circles',
                'Confessions',
                'Daydreams',
                'Deep Inquiry',
                'Silent Presence',
              ].map((word, i) => (
                <div key={`${setIndex}-${i}`} className="flex items-center gap-14">
                  <span
                    className="text-2xl md:text-3xl font-medium tracking-[0.12em] uppercase whitespace-nowrap font-mono"
                    style={{
                      color: '#F5EFE9',
                      textShadow: '0 0 24px rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    {word}
                  </span>
                  <span className="text-xl text-white/25">·</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 1: THREE ROOMS (Real App Implementation) */}
      <section className="py-20 lg:py-28 relative z-10 font-mono">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-14"
          >
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#928B91] mb-3">
              Three Rooms
            </p>
            <h2 className="text-3xl md:text-4xl font-light tracking-[0.06em] text-[#F5EFE9]">
              Every mood has its room.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {rooms.map((room, i) => (
              <motion.button
                type="button"
                key={room.id}
                onClick={() => navigate(room.path)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.55 }}
                className="relative flex flex-col justify-end p-6 text-left group overflow-hidden rounded-lg transition-all duration-400 hover:-translate-y-1 cursor-pointer"
                style={{
                  minHeight: '280px',
                  background: '#08080c',
                  border: `1px solid rgba(${room.rgb}, 0.42)`,
                  boxShadow: `0 16px 40px rgba(0, 0, 0, 0.65), 0 0 20px rgba(${room.rgb}, 0.12)`,
                }}
              >
                <img
                  src={room.img}
                  alt={room.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover brightness-[.55] contrast-[1.08] transition-transform duration-700 group-hover:scale-105 group-hover:brightness-[.72]"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(6,6,10,0.18) 0%, rgba(6,6,10,0.58) 58%, rgba(5,5,8,0.95) 100%)',
                  }}
                />

                <div className="relative z-10">
                  <h3
                    className="text-lg sm:text-xl font-bold tracking-[0.16em] uppercase mb-1.5"
                    style={{
                      color: room.color,
                      textShadow: `0 2px 12px rgba(0,0,0,0.95), 0 0 20px rgba(${room.rgb}, 0.45)`,
                    }}
                  >
                    {room.title}
                  </h3>
                  <p className="text-[11px] tracking-[0.12em] text-[#E7DED5]/80">
                    {room.tags}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2 (NEW): CIRCLES — Focused Conversations */}
      <section className="py-20 lg:py-24 relative z-10 font-mono">
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="rounded-xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
            style={{
              background: 'rgba(11, 11, 17, 0.84)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
            }}
          >
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#7B61FF] mb-3">
                Circles
              </p>
              <h2 className="text-2xl sm:text-3xl font-light tracking-[0.04em] text-[#F5EFE9] mb-4">
                Quiet threads, real dialogue.
              </h2>
              <p className="text-xs sm:text-sm text-[#928B91] font-sans leading-relaxed mb-6">
                Posts become active circle topics. Discuss back-and-forth without timeline noise.
              </p>

              <div className="space-y-3 border-t border-white/[0.06] pt-5">
                {circlePillars.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-4 text-xs">
                    <span className="uppercase tracking-[0.18em] text-[#928B91] text-[10px]">
                      {item.label}
                    </span>
                    <span className="text-[#E7DED5] font-sans text-right">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Minimal Conversation Preview */}
            <div
              className="rounded-xl p-5 space-y-3 border border-white/[0.07]"
              style={{ background: 'rgba(7, 7, 12, 0.9)' }}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.06] text-[10px] tracking-[0.18em] uppercase text-[#928B91]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7B61FF]" />
                  <span>Philo Circle</span>
                </span>
                <span>Live thread</span>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold bg-[#7B61FF]/20 text-[#7B61FF] border border-[#7B61FF]/45 flex-shrink-0">
                  L
                </span>
                <div className="rounded-2xl rounded-tl-sm px-3.5 py-2 text-xs text-[#F5EFE9] font-sans bg-white/[0.05] border border-white/[0.08]">
                  Silence teaches more than noise.
                </div>
              </div>

              <div className="flex items-start gap-2.5 flex-row-reverse">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold bg-[#FF7A1A]/20 text-[#FF7A1A] border border-[#FF7A1A]/50 flex-shrink-0">
                  M
                </span>
                <div
                  className="rounded-2xl rounded-tr-sm px-3.5 py-2 text-xs text-[#F5EFE9] font-sans"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 122, 26, 0.24) 0%, rgba(19, 18, 28, 0.94) 100%)',
                    border: '1px solid rgba(255, 122, 26, 0.45)',
                  }}
                >
                  Only when someone listens.
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3 (NEW): SANCTUARY — Minimal Architecture */}
      <section className="py-16 lg:py-24 relative z-10 font-mono">
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sanctuaryPillars.map((pillar, i) => (
              <motion.div
                key={pillar.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="rounded-xl p-6"
                style={{
                  background: 'rgba(11, 11, 17, 0.78)',
                  border: '1px solid rgba(255, 255, 255, 0.07)',
                }}
              >
                <span className="text-[10px] tracking-[0.22em] text-[#FF7A1A] block mb-3">
                  {pillar.num}
                </span>
                <h3 className="text-sm font-semibold tracking-[0.08em] uppercase text-[#F5EFE9] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[#928B91] font-sans leading-relaxed">
                  {pillar.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION - Minimal Restraint */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        className="py-24 lg:py-32 relative z-10 font-mono"
      >
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-light tracking-[0.06em] text-[#F5EFE9] mb-8">
            Step inside quietly.
          </h2>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="px-7 py-2.5 text-[11px] uppercase tracking-[0.22em] rounded-full bg-[#F5EFE9] text-[#08080c] font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              Join ESO
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-7 py-2.5 text-[11px] uppercase tracking-[0.22em] rounded-full border border-white/20 text-[#E7DED5] hover:border-white/40 hover:text-white transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </motion.section>

      {/* FOOTER - Minimal Flat Obsidian */}
      <footer
        className="border-t relative z-10 font-mono"
        style={{
          borderColor: 'rgba(255, 255, 255, 0.06)',
          background: 'rgba(6, 6, 10, 0.88)',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <EsoLogo className="h-7 w-auto" />
            <span className="h-4 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
            <p className="text-[11px] text-[#928B91]">
              Home for unique minds and deep thinkers
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] tracking-[0.14em] uppercase text-[#928B91]">
            <Link to="/explore" className="hover:text-[#F5EFE9] transition-colors">Explore</Link>
            <Link to="/about" className="hover:text-[#F5EFE9] transition-colors">About</Link>
            <Link to="/rules" className="hover:text-[#F5EFE9] transition-colors">Rules</Link>
            <Link to="/privacy" className="hover:text-[#F5EFE9] transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-[#F5EFE9] transition-colors">Terms</Link>
            <Link to="/community" className="hover:text-[#F5EFE9] transition-colors">Community</Link>
            <a
              href="https://t.me/hesed_perspectives"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5EFE9] transition-colors"
            >
              Telegram
            </a>
            <span className="text-white/25">© 2026 ESO</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Landing;
