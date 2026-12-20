'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as Accordion from '@radix-ui/react-accordion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock3,
  HeartPulse,
  Hospital as HospitalIcon,
  Layers,
  Menu,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MumbaiRouteMap } from '@/components/ui/mumbai-route-map';
import { SimulatedChip } from '@/components/ui/status-badge';
import { useDemoStore } from '@/state/useDemoStore';
import { Role } from '@/types/domain';

const FAQ_ITEMS = [
  {
    id: 'real-service',
    question: 'Is this a real emergency service?',
    answer:
      'No. GoldenHour is a hackathon prototype using simulated patients, hospital readiness and journeys.',
  },
  {
    id: 'guest-access',
    question: 'Can I explore without signing up?',
    answer:
      'Yes. Continue as a guest to explore sample cases across all four demo roles.',
  },
  {
    id: 'readiness',
    question: 'What does hospital readiness mean?',
    answer:
      "In this demo, readiness combines relevant resources, information freshness and a hospital's acceptance of a specific case.",
  },
  {
    id: 'how-it-works',
    question: 'How does the demo work?',
    answer:
      'Try a sample journey, switch roles and use scenario controls to see how alerts, routes and receiving status change. Progress is stored in this browser.',
  },
];

export function LandingPage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dataset = useDemoStore((s) => s.dataset);
  const enterSession = useDemoStore((s) => s.enterSession);
  const startGuidedDemo = useDemoStore((s) => s.startGuidedDemo);
  const resetDemo = useDemoStore((s) => s.resetDemo);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);

  const heroCase =
    dataset.cases.find((c) => c.id === 'GH-0427') || dataset.cases[0];
  const heroHospital =
    dataset.hospitals.find((h) => h.id === heroCase.assignedHospitalId) ||
    dataset.hospitals[0];

  useEffect(() => {
    document.title = 'GoldenHour — Every minute matters.';
  }, []);

  // GSAP ScrollTrigger choreography (respects prefers-reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined' || !rootRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Subtle hero depth parallax
      gsap.to('.gh-hero-media', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.gh-hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // Calm editorial section reveals
      gsap.utils.toArray<HTMLElement>('.gh-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // White stacking cards subtle scale-back as the next card rises over it
      const cards = gsap.utils.toArray<HTMLElement>('.gh-stack-card');
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        const nextCard = cards[i + 1];
        gsap.to(card, {
          scale: 0.94 - (cards.length - 2 - i) * 0.015,
          y: -10,
          opacity: 0.88,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 72%',
            end: 'top 28%',
            scrub: 0.5,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleRoleEntry = (role: Role, route: string) => {
    enterSession(role, undefined, true);
    router.push(route);
  };

  const handleStartGuided = () => {
    enterSession('dispatcher', undefined, true);
    startGuidedDemo();
    router.push('/demo/dispatch');
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-canvas text-ink">
      {/* Floating Pill Navigation */}
      <header className="fixed left-0 right-0 top-5 z-40 px-4 sm:px-6">
        <div className="mx-auto flex h-14 max-w-nav items-center justify-between rounded-full border border-border bg-[#FFFEFA] px-4 sm:px-5 shadow-nav">
          <Link href="/" aria-label="GoldenHour home" className="shrink-0">
            <BrandWordmark tone="dark" size="sm" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink/85"
          >
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="transition-colors hover:text-forest"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('explore-demo')}
              className="transition-colors hover:text-forest"
            >
              Explore the demo
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="transition-colors hover:text-forest"
            >
              About
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <Button
              size="sm"
              className="h-9 px-4"
              onClick={() => router.push('/login')}
            >
              Enter demo
            </Button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <Button
              size="sm"
              className="h-9 px-3.5 text-xs"
              onClick={() => router.push('/login')}
            >
              Enter demo
            </Button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-ink hover:bg-sage"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="mx-auto mt-2 max-w-nav rounded-2xl border border-border bg-surface p-4 shadow-nav md:hidden">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-medium text-ink hover:bg-sage"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('explore-demo')}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-medium text-ink hover:bg-sage"
              >
                Explore the demo
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-left text-sm font-medium text-ink hover:bg-sage"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleRoleEntry('dispatcher', '/demo/dispatch');
                }}
                className="mt-2 flex min-h-[44px] items-center justify-between rounded-xl bg-forest px-4 text-sm font-medium text-canvas"
              >
                Explore live demo as guest
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="gh-hero-section relative overflow-hidden bg-canvas min-h-[580px] sm:min-h-[700px] lg:min-h-[780px] flex flex-col justify-center">
        <picture className="gh-hero-media absolute inset-0 h-full w-full">
          <source media="(max-width: 767px)" srcSet="/images/hero-mumbai-dawn-sm.webp" type="image/webp" />
          <img
            src="/images/hero-mumbai-dawn.webp"
            alt="Luminous painterly Mumbai coastal morning with a white ambulance on the curved coastal road and a hazy skyline"
            width={1344}
            height={756}
            fetchPriority="high"
            decoding="sync"
            className="h-full w-full object-cover object-[50%_62%] sm:object-center"
          />
        </picture>
        <div className="hero-sky-scrim absolute inset-0" aria-hidden="true" />
        <div className="hero-blend-bottom absolute inset-x-0 bottom-0 h-44 sm:h-52" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-content px-6 sm:px-10 lg:px-14 pt-28 pb-24 text-center">
          <h1
            className="font-display mx-auto max-w-[14ch] text-ink leading-[0.98] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(3.3rem, 6.4vw, 6.2rem)' }}
          >
            Every minute matters. Make the{' '}
            <span className="italic text-emerald">next one</span> count.
          </h1>
          <p className="mx-auto mt-5 max-w-[46ch] text-base sm:text-[18px] leading-relaxed text-ink/85">
            Find a hospital that is ready. Help its team prepare before arrival.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => handleRoleEntry('dispatcher', '/demo/dispatch')}
            >
              Explore live demo
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="bg-surface/85 backdrop-blur-[2px]"
              onClick={() => scrollToSection('how-it-works')}
            >
              See how it works
            </Button>
          </div>

          <div className="mt-5 flex justify-center">
            <SimulatedChip
              label="Interactive prototype · Simulated patient data"
              className="bg-surface/88 backdrop-blur-[2px]"
            />
          </div>
        </div>
      </section>

      {/* Connected Journey + Framed Dashboard Preview */}
      <section
        id="how-it-works"
        className="relative scroll-mt-24 bg-canvas px-6 sm:px-10 lg:px-14 pt-8 pb-20 lg:pb-28"
      >
        <div className="mx-auto max-w-content">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            One connected journey
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[15px] sm:text-base font-medium text-ink">
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="transition-colors hover:text-emerald"
            >
              Dispatch
            </button>
            <span className="text-border" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="transition-colors hover:text-emerald"
            >
              Ambulance crew
            </button>
            <span className="text-border" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="transition-colors hover:text-emerald"
            >
              Receiving hospital
            </button>
            <span className="text-border" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="transition-colors hover:text-emerald"
            >
              Family
            </button>
          </div>

          {/* Framed Application Preview */}
          <div className="mt-10">
            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/login')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  router.push('/login');
                }
              }}
              aria-label="Open GoldenHour demo sign-in page"
              className="group relative mx-auto max-w-[1060px] cursor-pointer overflow-hidden rounded-frame border border-border/90 p-5 sm:p-8 lg:p-10 shadow-frame transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-emerald"
            >
              {/* Soft painterly foliage backdrop */}
              <img
                src="/images/hero-mumbai-dawn.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full scale-105 object-cover object-left opacity-80"
              />
              <div
                className="absolute inset-0 bg-forest-deep/35 backdrop-blur-[3px]"
                aria-hidden="true"
              />

              {/* Real HTML Miniature Application Window */}
              <div className="relative overflow-hidden rounded-[18px] border border-border bg-surface shadow-frame grid grid-cols-1 md:grid-cols-[170px_1fr]">
                {/* Mini forest sidebar */}
                <div className="hidden md:flex flex-col bg-forest p-4 text-canvas">
                  <BrandWordmark tone="light" size="sm" />
                  <div className="mt-7 space-y-1.5 text-[13px]">
                    <div className="flex items-center gap-2.5 rounded-lg bg-mint/15 px-3 py-2 font-medium text-canvas">
                      <Activity className="h-3.5 w-3.5 text-mint" aria-hidden="true" />
                      Live cases
                    </div>
                    <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-canvas/75">
                      <HospitalIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Hospitals
                    </div>
                    <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-canvas/75">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Handover
                    </div>
                    <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-canvas/75">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Activity
                    </div>
                  </div>
                  <div className="mt-auto pt-6 text-[11px] text-mint/80">
                    Mumbai demo · Simulated
                  </div>
                </div>

                {/* Mini dispatch body */}
                <div className="p-4 sm:p-6 bg-canvas">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl sm:text-[32px] leading-none text-ink">
                        A clearer path to care
                      </p>
                      <p className="mt-1 text-xs sm:text-[13px] text-muted">
                        Coordinate the ambulance, hospital and handover together.
                      </p>
                    </div>
                    <SimulatedChip label="Mumbai · Demo" />
                  </div>

                  <div className="mt-5 grid grid-cols-1 lg:grid-cols-[190px_1fr_210px] gap-4 items-stretch">
                    {/* Case ETA card */}
                    <div className="rounded-xl border border-border bg-surface p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">
                            {heroCase.id}
                          </span>
                          <span className="rounded-full bg-sage px-2 py-0.5 text-[11px] font-medium text-forest">
                            En route
                          </span>
                        </div>
                        <p className="mt-4 text-xs text-muted">Route to hospital</p>
                        <p className="mt-0.5 font-sans text-2xl font-semibold tracking-tight text-ink">
                          ETA {heroCase.status === 'arrived' ? 'Arrived' : `${heroCase.etaMinutes} min`}
                        </p>
                      </div>
                      <p className="mt-4 text-[11px] text-muted">
                        6.8 km · Illustrative corridor
                      </p>
                    </div>

                    {/* Local SVG Map */}
                    <MumbaiRouteMap
                      hospitals={dataset.hospitals}
                      activeCase={heroCase}
                      compact
                      showAllPins={false}
                      className="min-h-[160px]"
                    />

                    {/* Receiving hospital card */}
                    <div className="rounded-xl border border-border bg-surface p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-muted">
                            Receiving hospital
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {heroHospital.name}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald px-2.5 py-0.5 text-[11px] font-medium text-white">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Accepted
                        </span>
                      </div>
                      <ul className="mt-4 space-y-1.5 text-[12px] text-muted border-t border-border pt-3">
                        <li className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                          Trauma team ready
                        </li>
                        <li className="flex items-center gap-2">
                          <Stethoscope className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                          Receiving bay ready
                        </li>
                        <li className="flex items-center gap-2">
                          <HeartPulse className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                          Imaging available
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center font-display italic text-[22px] sm:text-[26px] text-ink/90">
              The right information. Before the ambulance arrives.
            </p>
          </div>
        </div>
      </section>

      {/* Readiness Editorial Split */}
      <section className="gh-reveal px-5 sm:px-10 lg:px-14 py-14 lg:py-24 bg-canvas overflow-x-clip">
        <div className="mx-auto max-w-content grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            {/* Seamless portrait blend: zero visible square edge, zero blur */}
            <div className="relative mx-auto max-w-[680px] lg:max-w-none bg-canvas overflow-hidden">
              <picture>
                <source media="(max-width: 767px)" srcSet="/images/clinician-morning-sm.webp" type="image/webp" />
                <img
                  src="/images/clinician-morning.webp"
                  alt="Editorial portrait of an Indian emergency clinician in sage scrubs looking toward warm morning light"
                  width={1100}
                  height={825}
                  loading="lazy"
                  decoding="async"
                  className="block w-full h-auto object-cover object-top scale-[1.08] mix-blend-multiply"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 72% 74% at 50% 48%, #000 50%, transparent 94%)',
                    maskImage:
                      'radial-gradient(ellipse 72% 74% at 50% 48%, #000 50%, transparent 94%)',
                  }}
                />
              </picture>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-canvas to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-canvas to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-canvas to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-canvas to-transparent"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-display text-[40px] sm:text-[52px] lg:text-[58px] leading-[1.02] text-ink">
              Ready is more than an empty bed.
            </h2>
            <p className="mt-5 max-w-[46ch] text-base sm:text-[17px] leading-relaxed text-muted">
              A hospital that is informed in advance can prepare the right people, the right
              equipment and the right space — so handover begins sooner and more calmly.
            </p>

            <div className="mt-8 divide-y divide-border border-y border-border">
              <div className="flex items-start gap-4 py-4">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-ink">The team.</span>{' '}
                  <span className="text-muted text-[15px]">
                    Relevant specialists are alerted and aligned before arrival.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-4 py-4">
                <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-ink">The equipment.</span>{' '}
                  <span className="text-muted text-[15px]">
                    Requested demo resources are checked and prepared in advance.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-4 py-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-ink">The acceptance.</span>{' '}
                  <span className="text-muted text-[15px]">
                    The receiving hospital explicitly confirms before status updates.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Family Editorial Split */}
      <section className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 bg-canvas">
        <div className="mx-auto max-w-content grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[40px] sm:text-[52px] lg:text-[56px] leading-[1.02] text-ink">
              A little clarity, when it matters most.
            </h2>
            <p className="mt-5 max-w-[40ch] text-base sm:text-[17px] leading-relaxed text-muted">
              From ambulance to receiving desk, families see confirmation, destination and
              estimated arrival — without exposing clinical details.
            </p>
            <div className="mt-7">
              <Button
                variant="secondary"
                onClick={() => handleRoleEntry('family', `/demo/family/${heroCase.id}`)}
              >
                Preview family view
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-frame border border-border px-6 pt-8 pb-0 sm:px-12 flex items-end justify-center min-h-[340px]">
              <img
                src="/images/login-mumbai-dawn.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-bottom"
              />
              <div className="absolute inset-0 bg-canvas/15" aria-hidden="true" />

              {/* Real HTML phone mockup */}
              <div className="relative w-full max-w-[300px] rounded-t-[34px] border-[6px] border-b-0 border-[#20251F] bg-canvas px-5 pt-5 pb-7 shadow-frame">
                <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-border" />
                <div className="flex flex-col items-center text-center">
                  <BrandWordmark tone="dark" size="sm" />
                  <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                    On the way
                  </p>
                  <p className="mt-1 font-display text-[32px] leading-tight text-ink">
                    Arrival in {heroCase.status === 'arrived' ? 'Arrived' : `${heroCase.etaMinutes} min`}
                  </p>
                  <div className="mt-4 w-full rounded-xl border border-border bg-surface p-3.5 text-left">
                    <div className="flex items-center gap-2 text-emerald text-xs font-semibold">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Hospital confirmed
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {heroHospital.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      The receiving team has been informed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Forest-Green Section */}
      <section
        id="explore-demo"
        className="scroll-mt-24 bg-forest text-canvas pt-20 lg:pt-28"
      >
        <div className="mx-auto max-w-content px-6 sm:px-10 lg:px-14">
          <h2 className="font-display text-center text-[42px] sm:text-[56px] lg:text-[64px] leading-[1.02]">
            One journey. <span className="italic text-mint">Everyone prepared.</span>
          </h2>

          {/* White Stacking Cards rising upward one by one on scroll */}
          <div className="mx-auto mt-12 sm:mt-14 max-w-[760px] space-y-6 pb-8">
            {/* Card 01 */}
            <article className="gh-stack-card sticky top-24 sm:top-28 z-10 rounded-[22px] border border-border bg-[#FFFFFF] p-6 sm:p-9 text-ink shadow-[0_24px_60px_rgba(3,28,22,0.34)] origin-top">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                  01 · Pre-alert logged
                </span>
                <span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest">
                  {heroCase.status === 'arrived' ? 'Arrived' : 'En route'}
                </span>
              </div>
              <div className="mt-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                <p className="font-display text-[44px] sm:text-[56px] leading-none text-ink">
                  {heroCase.id}
                </p>
                <span className="rounded-full border border-border bg-canvas px-3 py-1 text-xs font-medium text-muted self-start sm:self-auto">
                  Age {heroCase.age} · Major trauma
                </span>
              </div>
              <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed">
                Unnamed synthetic adult alert created by {heroCase.ambulanceId} with requested demo
                resources attached before arrival.
              </p>
            </article>

            {/* Card 02 */}
            <article className="gh-stack-card sticky top-28 sm:top-32 z-20 rounded-[22px] border border-border bg-[#FFFFFF] p-6 sm:p-9 text-ink shadow-[0_24px_60px_rgba(3,28,22,0.34)] origin-top">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald">
                  02 · Hospital confirmed
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Accepted
                </span>
              </div>
              <p className="mt-5 font-display text-[40px] sm:text-[52px] leading-[1.02] text-ink">
                {heroHospital.name}
              </p>
              <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed">
                Receiving bay, trauma team and imaging confirmed ready inside the hospital
                workspace — never assumed automatically.
              </p>
            </article>

            {/* Card 03 */}
            <article className="gh-stack-card sticky top-32 sm:top-36 z-30 rounded-[22px] border border-border bg-[#FFFFFF] p-6 sm:p-9 text-ink shadow-[0_24px_60px_rgba(3,28,22,0.34)] origin-top">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                  03 · Arrival estimate
                </span>
                <span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest">
                  {heroCase.routeVariant === 'alternate' ? 'Alternate detour' : 'Primary corridor'}
                </span>
              </div>
              <p className="mt-5 font-display italic text-[48px] sm:text-[62px] leading-none text-emerald tabular-nums">
                {heroCase.status === 'arrived'
                  ? 'Arrived'
                  : `${heroCase.etaMinutes} minutes`}
              </p>
              <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed">
                Shared live across dispatch, ambulance crew, receiving hospital and the simplified
                family arrival view.
              </p>
            </article>
          </div>

          {/* Three restrained feature summaries */}
          <div className="mx-auto mt-12 grid max-w-[920px] grid-cols-1 md:grid-cols-3 gap-8 border-t border-mint/20 pt-9">
            <div className="flex gap-3">
              <Activity className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <h3 className="text-[15px] font-semibold text-canvas">
                  Patient-specific readiness
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-canvas/75">
                  Match pathway tags and resource availability instead of generic bed counts.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <h3 className="text-[15px] font-semibold text-canvas">
                  Confirmed receiving team
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-canvas/75">
                  Keep requests visibly pending until a receiving role accepts them.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <h3 className="text-[15px] font-semibold text-canvas">
                  Updates that stay together
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-canvas/75">
                  A single local event history shared across same-browser demo tabs.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-bleed Team Handover Background Band */}
        <div className="relative mt-16 lg:mt-20 min-h-[460px] lg:min-h-[540px] flex items-center overflow-hidden border-t border-mint/15">
          <img
            src="/images/team-handover.webp"
            alt="Two Indian clinicians and an ambulance crew member calmly preparing beside a white ambulance in morning light"
            width={1152}
            height={864}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[72%_35%]"
          />
          {/* Smooth forest-green left-to-right scrim for crisp editorial legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest/75 to-forest-deep/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-forest-deep/65 via-transparent to-forest/40"
          />

          <div className="relative z-10 mx-auto w-full max-w-content px-6 sm:px-10 lg:px-14 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-[460px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mint">
                Receiving hospital view
              </p>
              <h3 className="mt-3 font-display text-[40px] sm:text-[52px] leading-[1.02] text-canvas">
                A better handover starts before arrival.
              </h3>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-canvas/85">
                Open the receiving hospital workspace to inspect pre-alerts, toggle readiness
                resources and confirm preparation.
              </p>
              <div className="mt-7">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-canvas text-ink hover:bg-sage border-transparent"
                  onClick={() => handleRoleEntry('hospital', '/demo/hospital')}
                >
                  Try the hospital view
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Subtle live notification overlay */}
            <div className="self-start lg:self-end rounded-2xl border border-border/80 bg-surface/95 px-4 py-3.5 text-ink shadow-frame backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald text-white">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Incoming case accepted
                  </p>
                  <p className="text-xs text-muted">
                    ETA {heroCase.etaMinutes} min · Receiving team notified
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guided Demo Invitation Band */}
      <section className="relative overflow-hidden bg-cloud-soft px-6 sm:px-10 lg:px-14 py-20 lg:py-24 text-center">
        <img
          src="/images/hero-mumbai-dawn.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top opacity-28"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-canvas via-cloud-soft/75 to-canvas"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-editorial">
          <h2 className="font-display italic text-[42px] sm:text-[56px] leading-[1.04] text-ink">
            Experience the whole journey.
          </h2>
          <p className="mt-3 text-base sm:text-[17px] text-ink/80">
            Open a case. Confirm a hospital. Follow the handover.
          </p>
          <div className="mt-7">
            <Button size="lg" onClick={handleStartGuided}>
              Start guided demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted">
            A demonstration, not an emergency service.
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="about" className="scroll-mt-24 bg-canvas px-6 sm:px-10 py-16 lg:py-24">
        <div className="mx-auto max-w-editorial">
          <h2 className="font-display text-center text-[38px] sm:text-[48px] leading-tight text-ink">
            Questions worth asking.
          </h2>

          <Accordion.Root
            type="single"
            collapsible
            defaultValue="real-service"
            className="mt-8 space-y-2.5"
          >
            {FAQ_ITEMS.map((item) => (
              <Accordion.Item
                key={item.id}
                value={item.id}
                className="overflow-hidden rounded-xl border border-border bg-surface transition-colors data-[state=open]:border-emerald/45 data-[state=open]:bg-sage/45"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full min-h-[52px] items-center justify-between gap-4 px-5 py-3.5 text-left text-[15px] font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
                      aria-hidden="true"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="accordion-content overflow-hidden">
                  <p className="px-5 pb-4 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>

      {/* Closing Hands Banner */}
      <section className="relative overflow-hidden bg-cloud-soft min-h-[260px] sm:min-h-[300px] flex items-center justify-center">
        <img
          src="/images/care-hands-banner.webp"
          alt="Two healthcare workers' hands gently passing a plain closed cream folder over pale morning wildflowers"
          width={1344}
          height={756}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[50%_62%]"
        />
        <div className="banner-soft-fade absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-content px-6 py-16 text-center">
          <h2 className="font-display italic text-[42px] sm:text-[56px] leading-tight text-ink">
            A clearer path to care.
          </h2>
          <div className="mt-5">
            <Button size="lg" onClick={() => handleRoleEntry('dispatcher', '/demo/dispatch')}>
              Explore GoldenHour
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer with oversized pale wordmark */}
      <footer className="relative overflow-hidden border-t border-border bg-canvas px-6 sm:px-10 lg:px-14 pt-12 pb-6">
        <div className="relative z-10 mx-auto max-w-content grid grid-cols-1 md:grid-cols-12 gap-10 pb-8">
          <div className="md:col-span-4 space-y-2.5">
            <BrandWordmark tone="dark" size="md" />
            <p className="text-sm text-muted max-w-[28ch]">
              Built for a better-prepared arrival.
            </p>
            <p className="text-xs text-muted pt-1">
              Mumbai edition · Hackathon demonstration
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <p className="font-semibold text-ink mb-3">Platform</p>
              <ul className="space-y-2 text-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('how-it-works')}
                    className="hover:text-forest"
                  >
                    How it works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoleEntry('dispatcher', '/demo/dispatch')}
                    className="hover:text-forest"
                  >
                    Explore the demo
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('about')}
                    className="hover:text-forest"
                  >
                    About
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-ink mb-3">Demo roles</p>
              <ul className="space-y-2 text-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoleEntry('dispatcher', '/demo/dispatch')}
                    className="hover:text-forest"
                  >
                    Dispatcher view
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoleEntry('ambulance', '/demo/ambulance')}
                    className="hover:text-forest"
                  >
                    Ambulance crew view
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoleEntry('hospital', '/demo/hospital')}
                    className="hover:text-forest"
                  >
                    Hospital view
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoleEntry('family', `/demo/family/${heroCase.id}`)}
                    className="hover:text-forest"
                  >
                    Family tracking
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-ink mb-3">Prototype info</p>
              <ul className="space-y-2 text-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoDialogOpen(true)}
                    className="hover:text-forest"
                  >
                    Demo information
                  </button>
                </li>
                <li>
                  <Link href="/login" className="hover:text-forest">
                    Demo sign-in
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoleEntry('dispatcher', '/demo/activity')}
                    className="hover:text-forest"
                  >
                    Activity log
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Pale Footer Wordmark */}
        <div
          aria-hidden="true"
          className="mx-auto max-w-content select-none overflow-hidden pt-2 text-center md:text-right"
        >
          <span
            className="font-display block leading-[0.82] tracking-[-0.03em] text-ink/[0.08]"
            style={{ fontSize: 'clamp(4.5rem, 16vw, 13.5rem)' }}
          >
            GoldenHour
          </span>
        </div>
      </footer>

      {/* Accessible Demo Information Dialog */}
      <Dialog open={infoDialogOpen} onOpenChange={setInfoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>About this demonstration</DialogTitle>
            <DialogDescription>
              GoldenHour is a frontend-only hackathon prototype built for PS-01: Golden-Hour
              Ambulance Routing &amp; Hospital Pre-Alert (Mumbai edition).
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-3 text-sm text-ink/90 leading-relaxed">
            <p>
              <strong>Simulated data only:</strong> All patients, eight hospitals, ambulances,
              routes, readiness tags and travel times are synthetic. No real emergency service,
              live traffic or hospital integration is connected.
            </p>
            <p>
              <strong>Browser-local storage:</strong> Demo state persists in{' '}
              <code className="rounded bg-sage px-1.5 py-0.5 text-xs">localStorage</code> under{' '}
              <code className="rounded bg-sage px-1.5 py-0.5 text-xs">goldenhour.demo.v1</code>,
              while each tab stores its selected role in{' '}
              <code className="rounded bg-sage px-1.5 py-0.5 text-xs">sessionStorage</code>.
              Same-browser tabs sync via BroadcastChannel. Different devices do not share state.
            </p>
            <p>
              <strong>Privacy note:</strong> Family view hides clinical details at the UI level,
              but because there is no backend authorization, this is a presentation demonstration,
              not a real confidentiality boundary.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                resetDemo();
                setInfoDialogOpen(false);
              }}
            >
              Reset demo data
            </Button>
            <Button onClick={() => setInfoDialogOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
