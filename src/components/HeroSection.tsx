'use client'

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { DONE_EVENT, isPreloaderRunning } from '@/components/ui/preloader';

/*
 * The view from the house. Every fate below is what the APSAD record files
 * against that photograph ("actuellement détruit", "restaurée en 1969", or the
 * date of the survey sheet). `wall` and `glow` come from the slide itself: the
 * colour film has drifted with age, and its light tints the room.
 */
const plates = [
  {
    src: '/archive/bijoutiers-1.jpg',
    alt: 'Shopfronts and two men under the vault of the Jeweler’s Souk in Beirut, on a slide faded to orange',
    name: 'The Jeweler’s Souk, Beirut',
    fate: 'Lost',
    position: '100% 62%',
    wall: '#43110a',
    glow: '#ff7b33',
  },
  {
    src: '/archive/abey-1.jpg',
    alt: 'A stone house in Abey with five arched windows of coloured glass',
    name: 'Nakad House, Abey',
    fate: 'Restored 1969',
    position: '50% 22%',
    wall: '#231a13',
    glow: '#d9c7a6',
  },
  {
    src: '/legacy/gallery/75.jpg',
    alt: 'The arcaded courtyard of the Khan el-Franj in Saida beside the sea, on a slide faded to rose',
    name: 'Khan el-Franj, Saida',
    fate: 'Recorded 1968',
    position: '60% 60%',
    wall: '#3a0d22',
    glow: '#ff7f98',
  },
  {
    src: '/legacy/gallery/200.jpg',
    alt: 'The fountain court and double staircase of the palace of Beiteddine under a deep blue sky',
    name: 'The Palace Court, Beiteddine',
    fate: 'Recorded 1966',
    position: '50% 58%',
    wall: '#15193f',
    glow: '#7d97ff',
  },
];

const HOLD_MS = 5600;

/*
 * The arcade, after the hall of the Sursock Palace (Beirut, 1860): three pointed
 * arches on two slim marble columns. Drawn 900 units wide; the legs run on and
 * the sill cuts them.
 */
const SPRING = 200;
const LEG = 3000;
const COLUMNS = [285, 615];
const EYE = { x: 450, y: 330 };

const spans = [
  { x0: 0, x1: COLUMNS[0] - 5 },
  { x0: COLUMNS[0] + 5, x1: COLUMNS[1] - 5 },
  { x0: COLUMNS[1] + 5, x1: 900 },
].map(({ x0, x1 }) => {
  const half = (x1 - x0) / 2;
  const rise = half * 1.2;
  return { x0, x1, cx: x0 + half, rise, r: (half * half + rise * rise) / (2 * half) };
});

/* k < 1 gives the far side of the wall, drawn in toward the eye */
const openings = (k: number) => {
  const x = (n: number) => EYE.x + (n - EYE.x) * k;
  const y = (n: number) => EYE.y + (n - EYE.y) * k;
  return spans
    .map(({ x0, x1, cx, rise, r }) => {
      const arc = `A${r * k} ${r * k} 0 0 1`;
      return `M${x(x0)} ${LEG}V${y(SPRING)}${arc} ${x(cx)} ${y(SPRING - rise)}${arc} ${x(x1)} ${y(SPRING)}V${LEG}Z`;
    })
    .join('');
};

/* A moulding that follows the arches and meets in a point over each column */
const moulding = (d: number) =>
  spans
    .map(({ x0, x1, cx, r }, i) => {
      const R = r + d;
      const lift = (x: number, c: number) => SPRING - Math.sqrt(R * R - (x - c) ** 2);
      const arc = `A${R} ${R} 0 0 1`;
      const start = i > 0 ? `M${COLUMNS[i - 1]} ${lift(COLUMNS[i - 1], x0 + r)}` : `M${x0 - d} ${LEG}V${SPRING}`;
      const end = i < 2 ? `${COLUMNS[i]} ${lift(COLUMNS[i], x1 - r)}` : `${x1 + d} ${SPRING}V${LEG}`;
      return `${start}${arc} ${cx} ${lift(cx, x0 + r)}${arc} ${end}`;
    })
    .join('');

const wall = `M-4000 -4000H4900V${LEG}H-4000Z${openings(1)}`;
const capital = 'M-25 200h50v9h-5c0 13-9 15-9 27h-22c0-12-9-14-9-27h-5z';
const pedestal = 'M-11 0h22v5h5v5c0 5 5 5 5 10h4v14h-50v-14h4c0-5 5-5 5-10v-5h5z';

function Letters({ text, from }: { text: string; from: number }) {
  let n = 0;
  return (
    <>
      {text.split(' ').map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && ' '}
          <span className="inline-block whitespace-nowrap">
            {word.split('').map((ch, c) => (
              <span key={c} className="hero-letter" style={{ '--i': from + n, '--n': n++ } as React.CSSProperties}>
                <span>{ch}</span>
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </>
  );
}

export default function HeroSection() {
  const [entered, setEntered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [{ current, previous }, setPlate] = useState({ current: 0, previous: -1 });
  const sectionRef = useRef<HTMLElement>(null);

  /* The light comes up once the preloader curtain lifts */
  useEffect(() => {
    const enter = () => {
      setEntered(true);
      setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    if (!isPreloaderRunning()) {
      enter();
      return;
    }
    window.addEventListener(DONE_EVENT, enter, { once: true });
    // safety net in case the curtain never lifts
    const fallback = setTimeout(enter, 3600);
    return () => {
      window.removeEventListener(DONE_EVENT, enter);
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let live = true;
    const next = (current + 1) % plates.length;
    const timer = setInterval(() => {
      // Once the walk begins, the view holds still.
      if (document.hidden || window.scrollY > 80) return;
      // Decoded first: a slow connection keeps the present view rather than showing a gap.
      sectionRef.current
        ?.querySelectorAll<HTMLImageElement>('.hero-plate img')
        [next].decode()
        .then(() => live && setPlate({ current: next, previous: current }), () => {});
    }, HOLD_MS);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [playing, current]);

  /* Leaning toward the window: CSS transitions do the easing */
  const lean = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = sectionRef.current;
    el?.style.setProperty('--lean-x', String((e.clientX / window.innerWidth - 0.5) * 2));
    el?.style.setProperty('--lean-y', String((e.clientY / window.innerHeight - 0.5) * 2));
  };

  const plate = plates[current];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="hero"
      data-entered={entered || undefined}
      onPointerMove={lean}
      style={{ '--hero-wall': plate.wall, '--hero-glow': plate.glow } as React.CSSProperties}
    >
      <div className="hero-stage">
        <div className="hero-scene">
          {/* Where the scroll leads */}
          <div className="hero-hammam">
            <Image
              src="/archive/hammam-1.jpg"
              alt="The great arch and octagonal marble fountain of the Hammam el-Jédid in Tripoli"
              fill
              sizes="100vw"
              fetchPriority="low"
              className="object-cover"
            />
          </div>

          <div className="hero-plates">
            {plates.map((p, i) => (
              <div
                key={p.src}
                className="hero-plate"
                data-state={i === current ? (previous < 0 ? 'first' : 'current') : i === previous ? 'previous' : undefined}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 1023px) 125vw, 66vw"
                  priority={i === 0}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  loading={i === 0 ? undefined : 'eager'}
                  className="object-cover"
                  style={{ objectPosition: p.position }}
                />
              </div>
            ))}
          </div>

          <div className="hero-wall" aria-hidden="true">
            <svg className="hero-arcade" viewBox="0 0 900 400">
              <defs>
                <radialGradient id="hero-spill" gradientUnits="userSpaceOnUse" cx="450" cy="330" r="760">
                  <stop offset="0" stopColor="var(--hero-glow)" stopOpacity="0.5" />
                  <stop offset="0.55" stopColor="var(--hero-glow)" stopOpacity="0.12" />
                  <stop offset="1" stopColor="var(--hero-glow)" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="hero-marble" gradientUnits="userSpaceOnUse" x1="-25" x2="25">
                  <stop offset="0.2" className="hero-marble-shade" />
                  <stop offset="0.42" className="hero-marble-lit" />
                  <stop offset="0.85" className="hero-marble-shade" />
                </linearGradient>
              </defs>
              <path d={openings(1) + openings(0.968)} fillRule="evenodd" className="hero-jamb" />
              <path d={wall} fillRule="evenodd" fill="var(--hero-wall)" />
              <path d={wall} fillRule="evenodd" fill="url(#hero-spill)" className="hero-light" />
              <path d={openings(1)} className="hero-line-edge" />
              <path d={moulding(13)} className="hero-line-moulding" />
              <path d={moulding(19)} className="hero-line-moulding" />
              {COLUMNS.map((x) => (
                <g key={x} transform={`translate(${x} 0)`} fill="url(#hero-marble)">
                  <path d={`M-11 234h22V${LEG}h-22z`} />
                  <path d={capital} />
                </g>
              ))}
            </svg>
            <svg className="hero-bases" viewBox="0 0 900 34" fill="url(#hero-marble)">
              {COLUMNS.map((x) => (
                <path key={x} d={pedestal} transform={`translate(${x} 0)`} />
              ))}
            </svg>
            <div className="hero-sill" />
          </div>

          <div className="hero-dusk" />

          <h1 className="hero-title font-display">
            <span className="sr-only">Guardians of a Vanishing Lebanon</span>
            <span aria-hidden="true" className="hero-guardians">
              <Letters text="Guardians of" from={0} />
            </span>
            <span aria-hidden="true" className="hero-line">
              <span className="hero-vanishing">
                <Letters text="a Vanishing" from={11} />
              </span>{' '}
              <span className="hero-lebanon">
                <Letters text="Lebanon" from={21} />
              </span>
            </span>
          </h1>

          <div className="hero-foot">
            <div className="hero-captions">
              <div className="hero-caption hero-caption-plate">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause the photographs' : 'Play the photographs'}
                  className="hero-toggle"
                >
                  {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                </button>
                <p key={current} className="hero-caption-text">
                  <em>{plate.fate}</em>
                  <span>{plate.name}</span>
                </p>
              </div>
              <p className="hero-caption hero-caption-hammam hero-caption-text">
                <em>Restored 1964</em>
                <span>Hammam el-Jédid, Tripoli</span>
              </p>
            </div>

            <span className="hero-cue font-display" aria-hidden="true">
              Step inside
            </span>

            <Link href="/get-involved" className="hero-action font-display group">
              <span>Become a Guardian</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        <p className="hero-creed">
          Since 1960, APSAD has stood between Lebanon&apos;s architectural treasures and their
          disappearance, restoring, documenting, and defending the places that hold our memory.
        </p>
      </div>
    </section>
  );
}
