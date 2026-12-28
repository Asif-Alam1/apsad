'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

interface TimelineEntry {
  year: string
  title: string
  place: string
  description: string
  /** From the archive, matched to the place by its own record */
  photo: string
  alt: string
  focus?: string
}

const PANEL_H = 'h-[clamp(480px,66vh,600px)]'

const ENTRIES: TimelineEntry[] = [
  {
    year: '1960',
    title: 'The Appeal',
    place: 'Beirut',
    description: 'APSAD is founded and issues its first appeal to the Lebanese people.',
    photo: '/archive/beirut-aerial-1.jpg',
    alt: 'Beirut and its river from the air',
  },
  {
    year: '1962',
    title: 'El-Dine Residence',
    place: 'Abey',
    description: 'The first restoration — a historic house later chosen as the British Ambassador’s residence.',
    photo: '/legacy/gallery/293.jpg',
    alt: 'The El-Dine residence in Abey, a stone house behind a tall cypress',
  },
  {
    year: '1964',
    title: 'Hammam el-Jédid',
    place: 'Tripoli',
    description: 'The 18th-century bathhouse restored with the Directorate General of Antiquities.',
    photo: '/archive/hammam-3.jpg',
    alt: 'Daylight through the pierced dome of the Hammam el-Jédid',
  },
  {
    year: '1969',
    title: 'Mar Estephan',
    place: 'Batroun',
    description: 'The coastal church returned to its parish, stone by stone.',
    photo: '/legacy/gallery/202.jpg',
    alt: 'The vaulted nave of Saint Stephen’s church in Batroun',
    focus: '50% 70%',
  },
  {
    year: '1972',
    title: 'Deir el-Qamar',
    place: 'The Chouf',
    description: 'A rehabilitated residence becomes APSAD’s regional home in the mountains.',
    photo: '/archive/deirelkamar-3.jpg',
    alt: 'The serail of Deir el-Qamar above its valley',
  },
  {
    year: '1978',
    title: 'The Jeweler’s Souk',
    place: 'Beirut',
    description: 'Reconstruction plans drawn for the old gold souk in the wake of war.',
    photo: '/archive/bijoutiers-3.jpg',
    alt: 'Shop signs over the arches of the Jeweler’s Souk in Beirut',
    focus: '50% 75%',
  },
  {
    year: '2001',
    title: 'The Old Souk',
    place: 'Jounieh',
    description: 'Rehabilitation and a pedestrian revival return evenings to the souk.',
    photo: '/legacy/gallery/138.jpg',
    alt: 'The old souk street in Jounieh, a car parked by its stone houses',
  },
  {
    year: '2012',
    title: 'Zaki Nassif House',
    place: 'Mashghara',
    description: 'The composer’s heirs entrust his family house to APSAD.',
    photo: '/legacy/events/42/011.jpg',
    alt: 'The restored Nassif house in Mashghara with its blue shutters',
  },
  {
    year: '2016',
    title: 'Zaki Nassif Museum',
    place: 'Mashghara',
    description: 'Museum, cultural centre, and music school open their doors.',
    photo: '/legacy/events/42/006.jpg',
    alt: 'A room of the Zaki Nassif Museum hung with paintings',
  },
  {
    year: '2016',
    title: 'Nahr el-Kalb',
    place: 'Kesrouan',
    description: 'With Factum Foundation, the river’s ancient stelae are studied for preservation.',
    photo: '/archive/nahrelkalb.jpg',
    alt: 'The three-arched stone bridge over Nahr el-Kalb',
  },
]

function EntryPanel({ entry, index, strip }: { entry: TimelineEntry; index: number; strip: boolean }) {
  if (strip) {
    return (
      <div className="relative shrink-0 w-[78vw] sm:w-[340px] snap-start pt-10 pr-8">
        <span className="absolute left-0 top-0 -translate-y-1/2 h-2.5 w-2.5 bg-primary" aria-hidden="true" />
        <EntryPhoto entry={entry} className="aspect-[4/3] mb-8" />
        <EntryText entry={entry} />
      </div>
    )
  }
  const yearAbove = index % 2 === 0
  return (
    <div className={`relative shrink-0 w-[360px] ${PANEL_H}`}>
      {/* Node on the continuous thread */}
      <span
        className="absolute left-0 top-1/2 -translate-y-1/2 h-2.5 w-2.5 bg-primary"
        aria-hidden="true"
      />
      <div
        className={`absolute left-0 right-8 flex flex-col ${
          yearAbove ? 'bottom-1/2 pb-9 justify-end' : 'top-1/2 pt-9'
        }`}
      >
        <EntryText entry={entry} />
      </div>
      {/* The photograph hangs on the other side of the thread */}
      <div className={`absolute left-0 right-8 h-1/2 ${yearAbove ? 'top-1/2 pt-9' : 'bottom-1/2 pb-9'}`}>
        <EntryPhoto entry={entry} className="h-full" />
      </div>
    </div>
  )
}

function EntryPhoto({ entry, className }: { entry: TimelineEntry; className: string }) {
  return (
    <div className={`border border-border p-2.5 ${className}`}>
      <div className="relative h-full overflow-hidden">
        <Image
          src={entry.photo}
          alt={entry.alt}
          fill
          sizes="(max-width: 639px) 70vw, 330px"
          className="plate object-cover"
          style={{ objectPosition: entry.focus }}
        />
      </div>
    </div>
  )
}

function EntryText({ entry }: { entry: TimelineEntry }) {
  return (
    <>
      <p className="font-display text-6xl lg:text-7xl text-foreground leading-none">{entry.year}</p>
      <p className="font-display text-[11px] uppercase tracking-[0.3em] text-primary mt-4">{entry.place}</p>
      <h3 className="font-display text-2xl mt-2 text-foreground">{entry.title}</h3>
      <p className="text-base text-muted-foreground leading-relaxed mt-3 max-w-[30ch]">{entry.description}</p>
    </>
  )
}

function ClosingPanel({ strip }: { strip: boolean }) {
  return (
    <div
      className={`relative shrink-0 w-[78vw] sm:w-[380px] snap-start ${
        strip ? 'pt-10' : `${PANEL_H} flex items-center`
      }`}
    >
      <span
        className={`absolute left-0 -translate-y-1/2 h-2.5 w-2.5 bg-primary ${strip ? 'top-0' : 'top-1/2'}`}
        aria-hidden="true"
      />
      <div className={strip ? '' : 'pl-8'}>
        <p className="font-display text-6xl lg:text-7xl text-primary leading-none">Today</p>
        <p className="text-lg text-muted-foreground leading-relaxed mt-6 max-w-[26ch]">
          The record is still being written.
        </p>
        <Link
          href="/get-involved"
          className="inline-flex items-center gap-2 mt-6 font-display text-[12px] uppercase tracking-[0.25em] text-foreground border-b border-primary pb-1 hover:text-primary transition-colors"
        >
          Add your name
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function TimelineHeading({ strip = false }: { strip?: boolean }) {
  return (
    <div
      className={
        strip
          ? 'px-6 md:px-12 max-w-2xl'
          : `shrink-0 w-[460px] pr-20 flex flex-col justify-center ${PANEL_H}`
      }
    >
      <p className="font-display text-[11px] uppercase tracking-[0.42em] text-primary mb-6">
        The Record · 1960 — Today
      </p>
      <h2
        className="font-display uppercase tracking-[0.04em] leading-[1.08] text-foreground"
        style={{ fontSize: 'clamp(2rem, 3.6vw, 3.25rem)' }}
      >
        Six decades of rescue
      </h2>
      <p className="text-lg text-muted-foreground leading-relaxed mt-6 max-w-[36ch]">
        Churches, souks, bathhouses, and family houses — each entry below is a
        place someone refused to let fall.
      </p>
    </div>
  )
}

/**
 * The Record — horizontal restoration timeline.
 *
 * Desktop with motion allowed: a sticky viewport where page scroll drives the
 * track horizontally (the one deliberate scroll-driven set-piece of the site).
 * Touch, small screens, or reduced motion: a native scroll-snap strip.
 */
export function RestorationTimeline() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const tickerRef = useRef<HTMLSpanElement>(null)
  const [sticky, setSticky] = useState(false)
  const [contentW, setContentW] = useState(0)
  const [travel, setTravel] = useState(0)

  /* The absolutely-positioned thread inflates scrollWidth, so measure the
     real content width from the last panel's right edge instead. */
  const measure = useCallback(() => {
    const track = trackRef.current
    const last = track?.lastElementChild as HTMLElement | null
    if (!track || !last) return
    const width = last.offsetLeft + last.offsetWidth + 48
    setContentW(width)
    setTravel(Math.max(0, width - window.innerWidth))
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wide = window.matchMedia('(min-width: 1024px)')
    const decide = () => setSticky(wide.matches && !reduced.matches)
    decide()
    wide.addEventListener('change', decide)
    reduced.addEventListener('change', decide)
    return () => {
      wide.removeEventListener('change', decide)
      reduced.removeEventListener('change', decide)
    }
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure, sticky])

  useEffect(() => {
    if (!sticky || travel === 0) return

    // Scroll events already come once a frame, while layout is clean. Waiting for
    // requestAnimationFrame would measure after other writes and force a second layout.
    const onScroll = () => {
      if (!wrapRef.current || !trackRef.current) return
      const rect = wrapRef.current.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
      trackRef.current.style.transform = `translate3d(${-progress * travel}px, 0, 0)`
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`
      }
      if (tickerRef.current) {
        // The entries are evenly spaced, their years are not: count from entry to entry
        const at = progress * (ENTRIES.length - 1)
        const from = Number(ENTRIES[Math.floor(at)].year)
        const to = Number(ENTRIES[Math.ceil(at)].year)
        const year = String(Math.round(from + (at % 1) * (to - from)))
        if (tickerRef.current.textContent !== year) tickerRef.current.textContent = year
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [sticky, travel])

  const track = (
    <div
      ref={trackRef}
      className={`relative flex pl-6 md:pl-12 pr-12 ${
        sticky
          ? 'items-center will-change-transform'
          : 'items-start pt-3 pb-2 overflow-x-auto snap-x snap-mandatory scroll-pl-6 md:scroll-pl-12'
      }`}
      style={sticky ? undefined : { scrollbarWidth: 'thin' }}
      {...(!sticky && {
        role: 'region',
        'aria-label': 'Restoration timeline, scroll horizontally',
        tabIndex: 0,
      })}
    >
      {/* The continuous thread */}
      <div
        className={`absolute h-px bg-border ${sticky ? 'left-[508px] top-1/2' : 'left-0 top-3'}`}
        style={{ width: contentW ? `${contentW - (sticky ? 508 : 0)}px` : '100%' }}
        aria-hidden="true"
      />
      {sticky && <TimelineHeading />}
      {ENTRIES.map((entry, i) => (
        <EntryPanel key={entry.year + entry.title} entry={entry} index={i} strip={!sticky} />
      ))}
      <ClosingPanel strip={!sticky} />
    </div>
  )

  if (!sticky) {
    return (
      <section className="relative py-20 overflow-hidden">
        <TimelineHeading strip />
        <div className="mt-14">{track}</div>
        <p className="font-display text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center mt-10 lg:hidden">
          Swipe to travel the record
        </p>
      </section>
    )
  }

  return (
    <section
      ref={wrapRef}
      className="relative"
      style={{ height: `calc(100vh + ${travel}px)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center pt-8">
        {track}
        {/* Live year ticker + progress hairline */}
        <div className="absolute bottom-10 [@media(max-height:820px)]:bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 [@media(max-height:820px)]:gap-2" aria-hidden="true">
          <span
            ref={tickerRef}
            className="font-display text-5xl [@media(max-height:820px)]:text-3xl text-primary tabular-nums leading-none"
          >
            1960
          </span>
          <div className="w-56 flex items-center gap-4">
            <span className="font-display text-[10px] tracking-[0.2em] text-muted-foreground">1960</span>
            <div className="relative flex-1 h-px bg-border overflow-hidden">
              <div
                ref={progressRef}
                className="absolute inset-0 bg-primary origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
            <span className="font-display text-[10px] tracking-[0.2em] text-muted-foreground">Today</span>
          </div>
        </div>
      </div>
    </section>
  )
}
