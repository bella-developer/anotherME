

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Layout from '../components/Layout';
import PageTransition from '../components/PageTransition';
import HomeTour from '../components/HomeTour';
import { usePageTitle } from '../hooks/usePageTitle';

const rooms = [
  {
    id: 'dark',
    name: 'DARK ROOM',
    tagline: 'Put it down.',
    description: 'confession, regrests and dark thoughts',
    path: '/rooms/dark',
    gif:
      'https://res.cloudinary.com/dbtm7etag/image/upload/v1792502428/converted_twbyo4.gif',
    glowColor: '#DC2626',
    glowRGB: '220, 38, 38',
    number: '01',
  },
  {
    id: 'fantasy',
    name: 'FANTASY ROOM',
    tagline: 'Let your mind wander.',
    description: 'day dreams, vibes, creative expression',
    path: '/rooms/fantasy',
    gif:
      'https://res.cloudinary.com/dbtm7etag/image/upload/v1792502433/converted_1_ik5xbs.gif',
    glowColor: '#FF7A1A',
    glowRGB: '255, 122, 26',
    number: '02',
  },
  {
    id: 'philo',
    name: 'PHILO ROOM',
    tagline: 'Think freely.',
    description: 'uncomfortable questions, controversies',
    path: '/rooms/philo',
    gif:
      'https://res.cloudinary.com/dbtm7etag/image/upload/v1792502429/converted_2_neetec.gif',
    glowColor: '#7B61FF',
    glowRGB: '123, 97, 255',
    number: '03',
  },
];

function Home() {
  usePageTitle('Home');

  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const reduceMotion = useReducedMotion();

  return (
    <PageTransition>
      <Layout leftSidebar={null} rightSidebar={null}>
        <main className="eso-home">
          <div className="eso-starfield" aria-hidden="true">
            <span className="eso-star eso-star--one" />
            <span className="eso-star eso-star--two" />
            <span className="eso-star eso-star--three" />
            <span className="eso-star eso-star--four" />
            <span className="eso-star eso-star--five" />
            <span className="eso-star eso-star--six" />
            <span className="eso-star eso-star--seven" />
            <span className="eso-star eso-star--eight" />
            <span className="eso-star eso-star--nine" />
            <span className="eso-star eso-star--ten" />
          </div>

          <section className="eso-hero" aria-labelledby="eso-page-title">
            <motion.h1
              id="eso-page-title"
              className="eso-title font-mono"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 }}
            >
              your safe space
            </motion.h1>
            <motion.p
              className="text-xs sm:text-sm text-[#928B91] font-mono tracking-wide mt-2"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.4 }}
            >
              for thoughts that don't fit anywhere
            </motion.p>
          </section>

          <section className="eso-rooms" data-tour="rooms" aria-label="Choose a room">
            {rooms.map((room, index) => (
              <motion.article
                key={room.id}
                className={`eso-room eso-room--${room.id} ${
                  hovered === room.id ? 'is-hovered' : ''
                }`}
                style={{
                  '--room-glow': room.glowColor,
                  '--room-rgb': room.glowRGB,
                  '--room-index': index,
                }}
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.85,
                  delay: reduceMotion ? 0 : 0.55 + index * 0.16,
                }}
                onMouseEnter={() => setHovered(room.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <button
                  type="button"
                  className="eso-room__portal"
                  onClick={() => navigate(room.path)}
                  onFocus={() => setHovered(room.id)}
                  onBlur={() => setHovered(null)}
                  aria-label={`Enter ${room.name.toLowerCase()}`}
                >
                  {/* Layer 1: Outer bronze architectural sill */}
                  <span className="eso-room__frame-outer" aria-hidden="true" />

                  {/* Layer 2: Room scene with centered title overlay */}
                  <span className="eso-room__scene">
                    <img
                      src={room.gif}
                      alt={room.name}
                      className="eso-room__video"
                      loading="lazy"
                      decoding="async"
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      aria-hidden="true"
                    />
                    <span className="eso-room__scene-shade" aria-hidden="true" />
                    <span className="eso-room__overlay-label">
                      <h2>{room.name}</h2>
                    </span>
                  </span>
                </button>

                <div className="eso-room__copy">
                  <button
                    type="button"
                    className="eso-enter"
                    onClick={() => navigate(room.path)}
                    onMouseEnter={() => setHovered(room.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <span>Enter room</span>
                  </button>
                </div>
              </motion.article>
            ))}
          </section>

          <motion.footer
            className="eso-footer"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
          >
            <p>This is your space. Take your time.</p>
          </motion.footer>
        </main>
        <HomeTour />

        <style>{`
          .eso-home {
            --eso-white: #f4f0eb;
            position: relative;
            isolation: isolate;
            min-height: calc(100vh - 4rem);
            overflow: hidden;
            padding: clamp(1.25rem, 3.4vh, 2.5rem) clamp(1rem, 3vw, 3rem) 1.5rem;
            color: var(--eso-white);
            background: transparent;
          }

          .eso-starfield {
            position: absolute;
            inset: 0;
            z-index: -1;
            overflow: hidden;
            pointer-events: none;
            opacity: .42;
            background-image:
              radial-gradient(1px 1px at 7% 14%, rgba(255,255,255,.85) 50%, transparent 100%),
              radial-gradient(1px 1px at 17% 67%, rgba(255,255,255,.7) 50%, transparent 100%),
              radial-gradient(1px 1px at 31% 9%, rgba(255,255,255,.8) 50%, transparent 100%),
              radial-gradient(1px 1px at 46% 24%, rgba(255,255,255,.65) 50%, transparent 100%),
              radial-gradient(1px 1px at 57% 11%, rgba(255,255,255,.8) 50%, transparent 100%),
              radial-gradient(1px 1px at 74% 18%, rgba(255,255,255,.7) 50%, transparent 100%),
              radial-gradient(1px 1px at 89% 41%, rgba(255,255,255,.8) 50%, transparent 100%),
              radial-gradient(1px 1px at 94% 79%, rgba(255,255,255,.65) 50%, transparent 100%),
              radial-gradient(1px 1px at 12% 91%, rgba(255,255,255,.6) 50%, transparent 100%),
              radial-gradient(1px 1px at 65% 83%, rgba(255,255,255,.75) 50%, transparent 100%);
          }

          .eso-star {
            position: absolute;
            width: 2px;
            height: 2px;
            border-radius: 50%;
            background: #c7c9d1;
            box-shadow: 0 0 5px 1px rgba(180, 185, 205, .15);
          }
          .eso-star--one { left: 4%; top: 30%; }
          .eso-star--two { left: 29%; top: 16%; }
          .eso-star--three { left: 40%; top: 49%; }
          .eso-star--four { left: 63%; top: 13%; }
          .eso-star--five { left: 82%; top: 7%; }
          .eso-star--six { left: 94%; top: 31%; }
          .eso-star--seven { left: 18%; top: 80%; }
          .eso-star--eight { left: 52%; top: 88%; }
          .eso-star--nine { left: 75%; top: 73%; }
          .eso-star--ten { left: 97%; top: 91%; }

          .eso-hero {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            margin: 0 auto clamp(1.4rem, 3vh, 2.25rem);
          }

          .eso-title {
            margin: 0;
            padding-left: .12em;
            color: #fbf8f4;
            font-family: var(--font-body, ui-sans-serif, sans-serif);
            font-size: clamp(2.5rem, 4.2vw, 4.5rem);
            font-weight: 200;
            line-height: 1.08;
            letter-spacing: .12em;
            text-shadow: 0 2px 24px rgba(255,255,255,.045);
          }

          .eso-rooms {
            position: relative;
            z-index: 1;
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: clamp(1rem, 2.7vw, 2.7rem);
            width: min(100%, 1280px);
            margin: 0 auto;
            align-items: start;
          }

          .eso-room {
            min-width: 0;
            --room-glow: #fff;
            --room-rgb: 255,255,255;
            --scene-inset: 0px;
          }

          .eso-room__portal {
            position: relative;
            display: block;
            width: 100%;
            aspect-ratio: 1.42 / 1;
            padding: 0;
            border: 0;
            border-radius: 2px;
            background: transparent;
            cursor: pointer;
            isolation: isolate;
            -webkit-tap-highlight-color: transparent;
            outline: none;
            transition: transform .45s cubic-bezier(.22, 1, .36, 1);
          }

          /* Thin outer architectural frame in room color */
          .eso-room__frame-outer {
            position: absolute;
            inset: 0;
            z-index: 2;
            border-radius: 2px;
            border: 1.5px solid rgba(var(--room-rgb), .58);
            background: transparent;
            box-shadow:
              0 18px 40px rgba(0, 0, 0, .72),
              0 4px 12px rgba(0, 0, 0, .55),
              0 0 16px rgba(var(--room-rgb), .14),
              inset 0 1px 0 rgba(var(--room-rgb), .18);
            pointer-events: none;
            transition: border-color .4s ease, box-shadow .4s ease;
          }

          /* Room viewport (no inner border layer) */
          .eso-room__scene {
            position: absolute;
            inset: var(--scene-inset);
            z-index: 1;
            display: block;
            overflow: hidden;
            border-radius: 2px;
            background: #080909;
            border: 0;
            box-shadow: inset 0 0 34px rgba(0, 0, 0, .92);
            transition: box-shadow .4s ease;
          }

          .eso-room__video {
            position: absolute;
            inset: 0;
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center;
            filter: brightness(.68) contrast(1.08) saturate(.75);
            transform: scale(1.01);
            transition: filter .8s ease, transform 1.1s cubic-bezier(.2,.7,.2,1);
          }

          .eso-room__scene-shade {
            position: absolute;
            inset: 0;
            background:
              linear-gradient(145deg, rgba(225, 185, 130, .05) 0%, transparent 28%),
              linear-gradient(180deg, rgba(0,0,0,.18), transparent 40%, rgba(0,0,0,.52)),
              linear-gradient(90deg, rgba(0,0,0,.22), transparent 16%, transparent 84%, rgba(0,0,0,.22));
            box-shadow: inset 0 0 34px rgba(0,0,0,.78);
            pointer-events: none;
          }

          .eso-room__portal:hover,
          .eso-room.is-hovered .eso-room__portal,
          .eso-room__portal:focus-visible {
            transform: translateY(-3px);
          }

          .eso-room__portal:hover .eso-room__frame-outer,
          .eso-room.is-hovered .eso-room__frame-outer,
          .eso-room__portal:focus-visible .eso-room__frame-outer {
            border-color: var(--room-glow);
            box-shadow:
              0 24px 52px rgba(0, 0, 0, .82),
              0 6px 16px rgba(0, 0, 0, .6),
              0 0 24px rgba(var(--room-rgb), .24),
              inset 0 1px 0 rgba(var(--room-rgb), .32);
          }

          .eso-room__portal:hover .eso-room__scene,
          .eso-room.is-hovered .eso-room__scene,
          .eso-room__portal:focus-visible .eso-room__scene {
            box-shadow: inset 0 0 28px rgba(0, 0, 0, .85);
          }

          .eso-room__portal:hover .eso-room__video,
          .eso-room.is-hovered .eso-room__video,
          .eso-room__portal:focus-visible .eso-room__video {
            filter: brightness(.78) contrast(1.1) saturate(.86);
            transform: scale(1.075);
          }

          .eso-room__portal:hover .eso-room__open-mark,
          .eso-room.is-hovered .eso-room__open-mark,
          .eso-room__portal:focus-visible .eso-room__open-mark {
            opacity: 1;
            transform: translate(0, 0);
          }

          .eso-room__portal:focus-visible {
            outline: 1px solid var(--room-glow);
            outline-offset: 7px;
          }

          .eso-room__copy {
            position: relative;
            text-align: center;
            padding: clamp(.75rem, 1.4vw, 1.15rem) .35rem 0;
          }

          .eso-room__overlay-label {
            position: absolute;
            inset: 0;
            z-index: 3;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 1.25rem;
            text-align: center;
            pointer-events: none;
          }

          .eso-room__overlay-label::before {
            content: '';
            position: absolute;
            inset: 0;
            background: radial-gradient(
              ellipse 76% 42% at 50% 50%,
              rgba(4, 4, 8, 0.72) 0%,
              rgba(4, 4, 8, 0.34) 55%,
              transparent 100%
            );
            pointer-events: none;
            transition: opacity .45s ease;
          }

          .eso-room__overlay-label h2 {
            position: relative;
            z-index: 1;
            margin: 0;
            padding-left: clamp(.28em, .38vw, .42em);
            color: #faf6f0;
            font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
            font-size: clamp(.78rem, 1.15vw, 1.1rem);
            font-weight: 400;
            letter-spacing: clamp(.28em, .38vw, .42em);
            word-spacing: .28em;
            line-height: 1.4;
            white-space: nowrap;
            text-shadow:
              0 2px 12px rgba(0, 0, 0, .98),
              0 0 26px rgba(0, 0, 0, .92),
              0 0 20px rgba(var(--room-rgb), .24);
            transition: color .45s ease, text-shadow .45s ease, letter-spacing .45s ease, transform .45s ease;
          }

          .eso-room.is-hovered .eso-room__overlay-label h2,
          .eso-room__portal:hover .eso-room__overlay-label h2,
          .eso-room__portal:focus-visible .eso-room__overlay-label h2 {
            color: #ffffff;
            letter-spacing: clamp(.31em, .42vw, .46em);
            text-shadow:
              0 2px 16px rgba(0, 0, 0, .98),
              0 0 22px rgba(var(--room-rgb), .78),
              0 0 42px rgba(var(--room-rgb), .38);
            transform: scale(1.03);
          }

          .eso-enter {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-top: 0;
            padding: .45rem .85rem .45rem calc(.85rem + .36em);
            border: 0;
            color: rgba(244, 240, 235, .64);
            background: transparent;
            font: 500 .62rem/1.4 var(--font-body, ui-sans-serif, sans-serif);
            letter-spacing: .36em;
            text-transform: uppercase;
            cursor: pointer;
            transition: color .35s ease, text-shadow .35s ease, transform .35s ease;
          }

          .eso-enter:hover,
          .eso-enter:focus-visible,
          .eso-room.is-hovered .eso-enter {
            color: var(--room-glow);
            text-shadow: 0 0 16px rgba(var(--room-rgb), .55);
            transform: translateY(-1px);
            outline: none;
          }

          .eso-footer {
            display: flex;
            align-items: center;
            justify-content: center;
            width: min(100%, 520px);
            margin: clamp(2.5rem, 6vh, 4.5rem) auto 0;
          }

          .eso-footer p {
            margin: 0;
            color: rgba(239, 235, 230, .54);
            font: 500 .62rem/1.5 var(--font-body, ui-sans-serif, sans-serif);
            letter-spacing: .22em;
            text-align: center;
            white-space: nowrap;
          }

          @media (min-width: 1500px) {
            .eso-home { padding-top: 3vh; }
            .eso-hero { margin-bottom: 3vh; }
            .eso-room__portal { aspect-ratio: 1.48 / 1; }
          }

          @media (max-width: 900px) {
            .eso-home { padding-top: 1.75rem; }
            .eso-hero { margin-bottom: 1.8rem; }
            .eso-rooms { gap: 1.1rem; }
            .eso-room__overlay-label h2 { letter-spacing: .18em; }
          }

          @media (max-width: 640px) {
            .eso-home {
              min-height: calc(100vh - 4rem);
              padding: 2.25rem 1.15rem 2rem;
            }
            .eso-hero { margin-bottom: 2rem; }
            .eso-title {
              max-width: 100%;
              font-size: clamp(2.15rem, 9vw, 3.2rem);
              letter-spacing: .045em;
            }
            .eso-rooms {
              grid-template-columns: minmax(0, 1fr);
              width: min(100%, 520px);
              gap: 2.4rem;
            }
            .eso-room__portal { aspect-ratio: 1.5 / 1; }
            .eso-room__copy { padding-top: .8rem; }
            .eso-room__overlay-label h2 { font-size: 1.08rem; letter-spacing: .22em; }
            .eso-enter { margin-top: 0; }
            .eso-footer { margin-top: 2.8rem; }
            .eso-footer p { font-size: .55rem; letter-spacing: .12em; }
          }

          @media (prefers-reduced-motion: reduce) {
            .eso-room__portal,
            .eso-room__frame-outer,
            .eso-room__scene,
            .eso-room__video,
            .eso-enter {
              transition: none !important;
            }
          }
        `}</style>
      </Layout>
    </PageTransition>
  );
}

export default Home;