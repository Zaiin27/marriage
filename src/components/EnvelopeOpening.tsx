import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import bismillahImage from '../assets/bismillah.webp';
import { FloralDecoration } from './FloralDecoration';
import { FlowerWaxSeal  } from './WaxSeal';

interface EnvelopeOpeningProps {
  coupleInitials: string;
  partner1: string;
  partner2: string;
  onOpenStart: () => void;
  onOpenComplete: () => void;
  /** Optional small line above the names */
  eyebrow?: string;
  /** Optional line under the names */
  subtitle?: string;
}

const PETAL_ITEMS = [
  { left: '12%', delay: '0s', duration: '6.8s', size: 17, rotate: 20 },
  { left: '28%', delay: '0.8s', duration: '7.5s', size: 14, rotate: -35 },
  { left: '48%', delay: '0.3s', duration: '7.0s', size: 19, rotate: 42 },
  { left: '66%', delay: '1.1s', duration: '7.8s', size: 15, rotate: -18 },
  { left: '84%', delay: '0.5s', duration: '7.2s', size: 16, rotate: 28 },
];

// Gold sparks that burst out when the wax seal breaks
const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.2 : -0.1);
  const dist = 55 + ((i * 37) % 60);
  return { dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist, size: 3 + (i % 3) * 1.5 };
});

// Gold dust that drifts up out of the envelope as the card rises
const DUST = Array.from({ length: 18 }, (_, i) => ({
  left: 12 + ((i * 41) % 76),
  rise: 150 + ((i * 53) % 190),
  drift: ((i * 29) % 50) - 25,
  size: 2 + (i % 4),
}));

export const EnvelopeOpening: React.FC<EnvelopeOpeningProps> = ({
  partner1,
  partner2,
  onOpenStart,
  onOpenComplete,
  eyebrow = 'Together with their families',
  subtitle = 'invite you to celebrate their wedding',
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const [showPetals, setShowPetals] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const floatWrapperRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const backWallRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sideFoldsRef = useRef<HTMLDivElement>(null);
  const frontPocketRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const sealShineRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const hintRingRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLParagraphElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const idleRef = useRef<gsap.core.Tween[]>([]);
  const introRef = useRef<gsap.core.Tween[]>([]);
  const cardShadowRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const morphRef = useRef<HTMLDivElement>(null);
  const stopParallaxRef = useRef<() => void>(() => {});

  /* ---------- Initial hidden states + idle "tap me" hint ---------- */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(containerRef);

      // card content starts hidden — revealed after the card leaves the envelope
      gsap.set(q('[data-fade]'), { opacity: 0, y: 12 });
      gsap.set(q('[data-ink]'), { clipPath: 'inset(0 0 0 100%)' });
      gsap.set(q('[data-line="t"]'), { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(q('[data-line="r"]'), { scaleY: 0, transformOrigin: '50% 0%' });
      gsap.set(q('[data-line="b"]'), { scaleX: 0, transformOrigin: '100% 50%' });
      gsap.set(q('[data-line="l"]'), { scaleY: 0, transformOrigin: '50% 100%' });

      // effects
      gsap.set(q('[data-spark]'), { opacity: 0 });
      gsap.set([ringRef.current, hintRingRef.current], {
        xPercent: -50,
        yPercent: -50,
        opacity: 0,
      });
      gsap.set(glowRef.current, { opacity: 0, scale: 0.85 });
      gsap.set(cardShadowRef.current, { opacity: 0 });
      gsap.set(morphRef.current, { autoAlpha: 0 });
      gsap.set(q('[data-morph-shine]'), { opacity: 0 });
      gsap.set(cardRef.current, { transformOrigin: '50% 100%' });
      gsap.set(q('[data-dust]'), { opacity: 0 });
      gsap.set(q('[data-dline="l"]'), { scaleX: 0, transformOrigin: '100% 50%' });
      gsap.set(q('[data-dline="r"]'), { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(q('[data-gem]'), { scale: 0, rotation: 45 });

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        // soft breathing seal + expanding ring = "tap me"
        idleRef.current = [
          gsap.to(sealRef.current, {
            scale: 1.045,
            duration: 1.4,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          }),
          gsap.fromTo(
            hintRingRef.current,
            { scale: 0.9, opacity: 0.55 },
            { scale: 1.9, opacity: 0, duration: 2.2, ease: 'power1.out', repeat: -1, repeatDelay: 0.5 }
          ),
          // a soft glint travels over the wax every few seconds
          gsap.fromTo(
            sealShineRef.current,
            { xPercent: -120, opacity: 0 },
            {
              xPercent: 140,
              opacity: 0.7,
              duration: 0.9,
              ease: 'power1.inOut',
              repeat: -1,
              repeatDelay: 2.6,
              delay: 1.4,
            }
          ),
        ];

        // entrance: the envelope drifts in, then the prompt fades up
        introRef.current = [
          gsap.from(rigRef.current, {
            opacity: 0,
            y: 36,
            scale: 0.93,
            duration: 1.2,
            ease: 'power3.out',
            delay: 0.1,
          }),
          gsap.from(promptRef.current, {
            opacity: 0,
            y: 10,
            duration: 0.8,
            ease: 'power2.out',
            delay: 0.9,
          }),
        ];

        // gentle parallax: the envelope tilts toward the pointer
        gsap.set(rigRef.current, { transformPerspective: 900 });
        const rotX = gsap.quickTo(rigRef.current, 'rotationX', { duration: 0.7, ease: 'power3.out' });
        const rotY = gsap.quickTo(rigRef.current, 'rotationY', { duration: 0.7, ease: 'power3.out' });
        const onMove = (e: PointerEvent) => {
          rotY((e.clientX / window.innerWidth - 0.5) * 12);
          rotX(-(e.clientY / window.innerHeight - 0.5) * 9);
        };
        window.addEventListener('pointermove', onMove);
        stopParallaxRef.current = () => window.removeEventListener('pointermove', onMove);
      }
    }, containerRef);

    return () => {
      stopParallaxRef.current();
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  const handleOpen = () => {
    if (isOpening) return;

    onOpenStart();

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // freeze the CSS idle float at its current offset so there is no visual jump
    const floatEl = floatWrapperRef.current;
    let startY = 0;
    try {
      if (floatEl && typeof DOMMatrixReadOnly !== 'undefined') {
        startY = new DOMMatrixReadOnly(getComputedStyle(floatEl).transform).m42 || 0;
      }
    } catch {
      startY = 0;
    }
    gsap.set(floatEl, { y: startY });

    idleRef.current.forEach((t) => t.kill());
    idleRef.current = [];
    introRef.current.forEach((t) => t.progress(1));
    introRef.current = [];
    stopParallaxRef.current();
    gsap.killTweensOf(rigRef.current, 'rotationX,rotationY');

    setIsOpening(true);
    setShowPetals(true);

    if (reduce) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: onOpenComplete,
      });
      return;
    }

    const q = gsap.utils.selector(containerRef);
    const h = floatEl?.offsetHeight ?? 520;
    const vh = window.innerHeight;

    // The open flap leans back and shows ~40% of the envelope height ABOVE it.
    // Scale + shift the whole rig so flap + envelope always fit the screen.
    const fitScale = Math.min(1, Math.max(0.6, (vh - 48) / (h * 1.42)));
    const fitShift = h * 0.2 * fitScale;
    const sinkY = h * 0.44;
    const riseY = (cardRef.current?.offsetHeight ?? h) * 0.29;

    const envelopeParts = [
      backWallRef.current,
      sideFoldsRef.current,
      frontPocketRef.current,
      flapRef.current,
    ];

    gsap.to(floatEl, { y: 0, duration: 0.3, ease: 'power2.out' });

    const tl = gsap.timeline({ onComplete: onOpenComplete });
    timelineRef.current = tl;

    /* ───────── ACT 1 · The seal breaks (0 → 1.0s) ───────── */
    tl.to(promptRef.current, { opacity: 0, y: 10, duration: 0.35, ease: 'power2.out' }, 0);

    // make room: level the tilt and frame the envelope so the flap never leaves the screen
    tl.to(
      rigRef.current,
      {
        scale: fitScale,
        y: fitShift,
        rotationX: 0,
        rotationY: 0,
        duration: 1.0,
        ease: 'power3.inOut',
      },
      0
    );

    // light sweep across wax
    tl.fromTo(
      sealShineRef.current,
      { xPercent: -120, opacity: 0 },
      { xPercent: 140, opacity: 0.8, duration: 0.5, ease: 'power1.inOut', immediateRender: false },
      0.08
    );

    // seal is pressed, then "cracks" — small shake, then lifts away
    tl.to(sealRef.current, { scale: 0.93, duration: 0.14, ease: 'power2.out' }, 0.1)
      .to(sealRef.current, { rotate: -3, duration: 0.05, yoyo: true, repeat: 3, ease: 'none' }, 0.24)
      .to(
        sealRef.current,
        { scale: 1.12, y: -14, opacity: 0, duration: 0.6, ease: 'power2.out' },
        0.44
      );

    // gold ring + sparks
    tl.fromTo(
      ringRef.current,
      { scale: 0.7, opacity: 0.9 },
      { scale: 2.6, opacity: 0, duration: 0.85, ease: 'power2.out', immediateRender: false },
      0.44
    );
    tl.fromTo(
      q('[data-spark]'),
      { x: 0, y: 0, opacity: 1, scale: 1 },
      {
        x: (i: number) => SPARKS[i].dx,
        y: (i: number) => SPARKS[i].dy,
        opacity: 0,
        scale: 0.2,
        duration: 1.0,
        ease: 'power3.out',
        stagger: 0.012,
        immediateRender: false,
      },
      0.46
    );

    /* ───────── ACT 2 · The flap unfolds (0.9 → 2.3s) ───────── */
    // swings up past vertical, overshoots a touch, then leans back against the wall
    tl.to(
      flapRef.current,
      {
        rotateX: 196,
        duration: 0.8,
        ease: 'power2.in',
        transformOrigin: 'top center',
      },
      0.9
    );
    tl.to(
      flapRef.current,
      {
        rotateX: 216,
        duration: 0.9,
        ease: 'power2.out',
        transformOrigin: 'top center',
      },
      1.7
    );
    // at ~90° (flap edge-on) drop the flap behind the card so layering stays correct
    tl.set(flapRef.current, { zIndex: 15 }, 1.45);

    // warm light spills out of the opened envelope
    tl.to(glowRef.current, { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' }, 1.35);

    // the glow breathes while the card is rising
    tl.to(
      glowRef.current,
      { scale: 1.1, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 },
      2.4
    );

    /* ───────── ACT 3 · The card rises out (2.0 → 3.7s) ───────── */
    // the card lifts with a gentle sway…
    tl.to(cardRef.current, { yPercent: -29, duration: 1.7, ease: 'power3.out' }, 2.0);
    tl.fromTo(
      cardRef.current,
      { rotate: 1.6 },
      { rotate: 0, duration: 1.7, ease: 'elastic.out(0.9, 0.55)', immediateRender: false },
      2.0
    );

    // the card starts tipped back and levels out as it rises
    tl.fromTo(
      cardRef.current,
      { rotationX: 12, transformPerspective: 1000 },
      { rotationX: 0, duration: 1.6, ease: 'power3.out', immediateRender: false },
      2.0
    );
    // a soft shadow follows the card so it feels lifted off the paper
    tl.to(cardShadowRef.current, { opacity: 0.55, y: -riseY, duration: 1.7, ease: 'power3.out' }, 2.0);

    // gold dust floats up out of the envelope mouth
    tl.fromTo(
      q('[data-dust]'),
      { y: 0, x: 0, scale: 0.4 },
      {
        y: (i: number) => -DUST[i].rise,
        x: (i: number) => DUST[i].drift,
        scale: 1,
        duration: 1.8,
        ease: 'power1.out',
        stagger: 0.07,
        immediateRender: false,
      },
      1.9
    );
    tl.to(q('[data-dust]'), { opacity: 0.95, duration: 0.45, ease: 'power1.out', stagger: 0.07 }, 1.9);
    tl.to(q('[data-dust]'), { opacity: 0, duration: 0.9, ease: 'power1.in', stagger: 0.07 }, 2.9);

    // …while the envelope sinks away beneath it (the card slides out of the pocket)
    tl.to(envelopeParts, { y: sinkY, duration: 1.7, ease: 'power2.inOut' }, 2.0);
    tl.to(glowRef.current, { opacity: 0, duration: 0.9, ease: 'power1.in' }, 3.0);
    tl.to(
      envelopeParts,
      { opacity: 0, scale: 0.94, duration: 0.7, ease: 'power1.in' },
      3.1
    );

    // card is now fully clear of the pocket → safe to bring it to the very front
    tl.set(cardRef.current, { zIndex: 80 }, 3.75);

    const calligraphyRevealStart = 3.95;
    const calligraphyRevealDuration = 1.25;
    const invitationTransitionDelay =
      calligraphyRevealStart + calligraphyRevealDuration - 3.45;

    /* ───────── ACT 4 · The card is written (2.4 → 5.2s) ───────── */
    // gold frame draws itself, clockwise
    tl.to(q('[data-line="t"]'), { scaleX: 1, duration: 0.55, ease: 'none' }, 2.3);
    tl.to(q('[data-line="r"]'), { scaleY: 1, duration: 0.6, ease: 'none' }, 2.85);
    tl.to(q('[data-line="b"]'), { scaleX: 1, duration: 0.55, ease: 'none' }, 3.45);
    tl.to(q('[data-line="l"]'), { scaleY: 1, duration: 0.6, ease: 'none' }, 4.0);

    tl.to(
      q('[data-fade]'),
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.14 },
      2.5
    );
    // ornament divider grows from the centre
    tl.to(q('[data-gem]'), { scale: 1, duration: 0.6, ease: 'back.out(2.5)' }, 3.6);
    tl.to(q('[data-dline]'), { scaleX: 1, duration: 0.7, ease: 'power2.out' }, 3.7);
    // Calligraphy reveals from right to left after the card clears the envelope.
    tl.to(
      q('[data-ink]'),
      {
        clipPath: 'inset(0 0 0 0%)',
        duration: calligraphyRevealDuration,
        ease: 'power2.inOut',
        stagger: 0.4,
      },
      calligraphyRevealStart
    );

    /* ───────── ACT 5 · The card grows into the invitation ───────── */
    const heroEl = document.getElementById('invitation');
    const heroRect = heroEl?.getBoundingClientRect();

    if (heroRect && heroRect.width > 0 && heroRect.height > 0 && morphRef.current) {
      const target = {
        left: heroRect.left,
        top: heroRect.top,
        width: heroRect.width,
        height: heroRect.height,
      };
      const morph = morphRef.current;

      // the morph paper is built at its FINAL size; it only ever moves/scales via transforms
      gsap.set(morph, {
        width: target.width,
        height: target.height,
        left: 0,
        top: 0,
        x: 0,
        y: 0,
        transformOrigin: '0 0',
        autoAlpha: 0,
      });

      // 1) the written details lift away and dissolve, leaving blank paper
      tl.to(
        q('[data-content]'),
        { opacity: 0, y: -10, duration: 0.5, ease: 'power2.in' },
        3.45 + invitationTransitionDelay
      );
      tl.to(
        q('[data-card-deco]'),
        { opacity: 0, duration: 0.5, ease: 'power1.in' },
        3.5 + invitationTransitionDelay
      );
      tl.to(
        cardShadowRef.current,
        { opacity: 0, duration: 0.6, ease: 'power2.out' },
        3.5 + invitationTransitionDelay
      );

      // 2) swap: morph paper appears exactly on top of the envelope card
      tl.call(
        () => {
          const r = cardRef.current?.getBoundingClientRect();
          if (!r) return;
          gsap.set(morph, {
            x: r.left,
            y: r.top,
            scaleX: r.width / target.width,
            scaleY: r.height / target.height,
            autoAlpha: 1,
          });
          gsap.set(cardRef.current, { opacity: 0 });
        },
        undefined,
        3.95 + invitationTransitionDelay
      );

      // 3) grow into the hero position, with a soft overshoot and a light sweep
      tl.to(
        morph,
        {
          x: target.left,
          y: target.top,
          scaleX: 1,
          scaleY: 1,
          duration: 1.35,
          ease: 'back.out(1.05)',
        },
        4.0 + invitationTransitionDelay
      );
      tl.fromTo(
        q('[data-morph-shine]'),
        { xPercent: -130, opacity: 0 },
        { xPercent: 330, opacity: 0.85, duration: 1.1, ease: 'power1.inOut', immediateRender: false },
        4.15 + invitationTransitionDelay
      );

      // 4) page background melts in underneath
      tl.to(
        bgRef.current,
        { opacity: 0, duration: 1.0, ease: 'power1.inOut' },
        4.4 + invitationTransitionDelay
      );
    } else {
      // fallback (no hero on the page): settle in place and crossfade out
      tl.to(rigRef.current, { scale: 1, y: 0, duration: 1.1, ease: 'power3.inOut' }, 3.8);
      tl.to(cardRef.current, { yPercent: 0, duration: 1.1, ease: 'power3.inOut' }, 3.8);
      tl.to(
        containerRef.current,
        { opacity: 0, duration: 0.5, ease: 'power2.out' },
        5.7
      );
    }
  };

  return (
    /* Layer 1: Background */
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-5 py-8"
    >
      {/* Background layer (fades out at the end so the page bg melts in underneath) */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, #F3E6D6 0%, #E5D2BA 58%, #D8C0A3 100%)',
        }}
      />
      {/* Subtle floating creamy-white petals during opening */}
      {showPetals && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-[65]">
          {PETAL_ITEMS.map((petal, idx) => (
            <span
              key={idx}
              className="animate-petal-drift absolute -top-8 rounded-[65%_35%_60%_40%/60%_40%_60%_40%] bg-gradient-to-br from-[#FFFDF9] to-[#EFE2D0] shadow-sm"
              style={
                {
                  left: petal.left,
                  width: `${petal.size}px`,
                  height: `${Math.round(petal.size * 1.28)}px`,
                  transform: `rotate(${petal.rotate}deg)`,
                  '--petal-delay': petal.delay,
                  '--petal-duration': petal.duration,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Morph paper: takes over from the envelope card and grows into the hero box
          (transform-only animation → no layout work, no jitter) */}
      <div
        ref={morphRef}
        aria-hidden="true"
        className="absolute left-0 top-0 z-[90] overflow-hidden bg-[#FFF9F1] paper-grain border border-[#D5C0A0]/70 shadow-[0_18px_46px_-14px_rgba(78,49,48,0.2)] pointer-events-none will-change-transform"
        style={{ visibility: 'hidden' }}
      >
        <div
          data-morph-shine
          className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
        />
      </div>

      {/* Idle float wrapper (CSS float only — never carries GSAP scale) */}
      <div
        ref={floatWrapperRef}
        className={`relative w-[min(92vw,395px)] sm:w-[415px] aspect-[10/9] ${
          !isOpening ? 'animate-gentle-float' : ''
        }`}
      >
        {/* Rig: GSAP frames/scales the whole envelope here, one stacking context */}
        <div ref={rigRef} className="relative w-full h-full isolate">
          {/* 3D perspective stage */}
          <div className="relative w-full h-full isolate" style={{ perspective: '1200px' }}>
            {/* Accessible trigger (separate from 3D layers to avoid flattening bugs) */}
            {!isOpening && (
              <button
                type="button"
                onClick={handleOpen}
                aria-label={`Tap to open wedding invitation for ${partner1} and ${partner2}`}
                className="group absolute inset-0 z-[70] cursor-pointer rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4E3130] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E5D2BA]"
              />
            )}

            {/* z-10 · Envelope back */}
            <div
              ref={backWallRef}
              aria-hidden="true"
              className="absolute inset-0 z-[10] rounded-[14px] bg-[#492023] paper-grain ring-1 ring-[#D4B475]/55 shadow-[0_28px_68px_-14px_rgba(60,24,26,0.52),0_6px_22px_rgba(60,24,26,0.24)]"
            />

            {/* z-12 · Warm light that spills out when the flap opens */}
            <div
              ref={glowRef}
              aria-hidden="true"
              className="absolute inset-x-5 top-[6%] bottom-[8%] z-[12] rounded-[50%] pointer-events-none blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 40%, rgba(255,233,184,0.95) 0%, rgba(240,190,120,0.55) 45%, rgba(240,190,120,0) 75%)',
              }}
            />

            {/* z-19 · soft shadow that follows the card */}
            <div
              ref={cardShadowRef}
              aria-hidden="true"
              className="absolute inset-x-7 top-10 bottom-2 z-[19] rounded-[2px] bg-[#3B181A]/45 blur-2xl pointer-events-none"
            />

            {/* z-20 · Invitation card (rises behind the front pocket, then comes to front) */}
            <div
              ref={cardRef}
              aria-hidden="true"
              className="absolute inset-x-3.5 top-6 bottom-5 z-[20] rounded-[2px] bg-[#FFF9F1] paper-grain border border-[#D5C0A0] shadow-[0_14px_34px_0px_rgba(60,24,26,0.22)] flex flex-col items-center justify-center px-6 text-center overflow-hidden will-change-transform"
            >
              {/* double frame: faint static outer + gold inner that draws itself */}
              <div data-card-deco className="absolute inset-1.5 border border-[#B49A64]/25 pointer-events-none" />
              <div data-card-deco className="absolute inset-3 pointer-events-none">
                <span data-line="t" className="absolute left-0 right-0 top-0 h-px bg-[#B49A64]/70" />
                <span data-line="r" className="absolute right-0 top-0 bottom-0 w-px bg-[#B49A64]/70" />
                <span data-line="b" className="absolute left-0 right-0 bottom-0 h-px bg-[#B49A64]/70" />
                <span data-line="l" className="absolute left-0 top-0 bottom-0 w-px bg-[#B49A64]/70" />
              </div>

              <div data-card-deco className="absolute inset-0 pointer-events-none">
                <FloralDecoration corner="top-left" surface="ivory" size="sm" />
              </div>
              <div data-card-deco className="absolute inset-0 pointer-events-none">
                <FloralDecoration corner="bottom-right" surface="ivory" size="sm" />
              </div>

              <div data-content className="relative z-10 flex flex-col items-center">
              {/* Ornamental gold flourish */}
              <div
                data-fade
                aria-hidden="true"
                className="relative z-10 mb-5 flex items-center justify-center gap-2.5 text-[#B49A64]"
              >
                <span className="h-px w-8 bg-gradient-to-l from-[#B49A64]/80 to-transparent" />
                <svg
                  width="36"
                  height="22"
                  viewBox="0 0 36 22"
                  fill="none"
                  className="shrink-0 opacity-90"
                >
                  <path
                    d="M18 1.5L21 7.5L18 13.5L15 7.5L18 1.5Z"
                    fill="#B49A64"
                    fillOpacity="0.85"
                  />
                  <path
                    d="M18 13.5C15 17 10.5 18.5 5 18C8.5 15.5 12 14.5 18 13.5Z"
                    fill="#B49A64"
                    fillOpacity="0.55"
                  />
                  <path
                    d="M18 13.5C21 17 25.5 18.5 31 18C27.5 15.5 24 14.5 18 13.5Z"
                    fill="#B49A64"
                    fillOpacity="0.55"
                  />
                  <path
                    d="M18 13.5C13.5 12 9 9.5 6 5C10.5 7 14 9 18 13.5Z"
                    stroke="#B49A64"
                    strokeWidth="0.9"
                    strokeOpacity="0.7"
                  />
                  <path
                    d="M18 13.5C22.5 12 27 9.5 30 5C25.5 7 22 9 18 13.5Z"
                    stroke="#B49A64"
                    strokeWidth="0.9"
                    strokeOpacity="0.7"
                  />
                  <circle cx="18" cy="18.5" r="1.4" fill="#632C2F" fillOpacity="0.85" />
                </svg>
                <span className="h-px w-8 bg-gradient-to-r from-[#B49A64]/80 to-transparent" />
              </div>

              <p
                data-fade
                className="relative z-10 mb-4 font-display italic text-[13px] leading-snug text-[#4E3130]/75"
              >
                {eyebrow}
              </p>

              <div
                data-ink
                className="relative z-10 mx-auto my-2 flex w-full max-w-[240px] items-center justify-center"
              >
                <img
                  src={bismillahImage}
                  alt="Bismillah calligraphy"
                  className="block h-auto w-full max-w-[230px] object-contain"
                />
              </div>

              {/* ornament divider */}
              <div className="relative z-10 mt-5 mb-3 flex items-center gap-2">
                <span data-dline="l" className="h-px w-10 bg-[#B49A64]/60" />
                <span data-gem className="h-1.5 w-1.5 bg-[#632C2F]" />
                <span data-dline="r" className="h-px w-10 bg-[#B49A64]/60" />
              </div>

              <p
                data-fade
                className="relative z-10 max-w-[260px] font-display italic text-[11px] leading-snug text-[#4E3130]/75"
              >
                {subtitle}
              </p>

              </div>
            </div>

            {/* z-30 · Curved couture side folds */}
            <div
              ref={sideFoldsRef}
              aria-hidden="true"
              className="absolute inset-0 z-[30] rounded-[14px] overflow-hidden pointer-events-none"
            >
              <svg viewBox="0 0 360 560" preserveAspectRatio="none" className="w-full h-full">
                <defs>
                  <linearGradient id="leftFoldGrad" x1="0%" y1="0%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#6E3337" />
                    <stop offset="100%" stopColor="#522326" />
                  </linearGradient>
                  <linearGradient id="rightFoldGrad" x1="100%" y1="0%" x2="0%" y2="50%">
                    <stop offset="0%" stopColor="#72363A" />
                    <stop offset="100%" stopColor="#4F2124" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,0 C82,135 138,225 186,282 C138,340 82,425 0,560 Z"
                  fill="url(#leftFoldGrad)"
                />
                <path
                  d="M0,0 C82,135 138,225 186,282 C138,340 82,425 0,560"
                  fill="none"
                  stroke="#D4B475"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <path
                  d="M360,0 C278,135 222,225 174,282 C222,340 278,425 360,560 Z"
                  fill="url(#rightFoldGrad)"
                />
                <path
                  d="M360,0 C278,135 222,225 174,282 C222,340 278,425 360,560"
                  fill="none"
                  stroke="#D4B475"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* z-40 · Sculpted couture front pocket + corner floral */}
            <div
              ref={frontPocketRef}
              aria-hidden="true"
              className="absolute inset-0 z-[40] rounded-[14px] overflow-hidden pointer-events-none"
            >
              <svg viewBox="0 0 360 560" preserveAspectRatio="none" className="w-full h-full">
                <defs>
                  <linearGradient id="bottomPocketGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#7C3B3F" />
                    <stop offset="55%" stopColor="#632C2F" />
                    <stop offset="100%" stopColor="#4F2124" />
                  </linearGradient>
                  <filter id="pocketShadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="-4" stdDeviation="6" floodColor="#351416" floodOpacity="0.42" />
                  </filter>
                </defs>
                {/* Graceful ogee curved pocket */}
                <path
                  d="M0,560 C58,420 124,316 180,256 C236,316 302,420 360,560 Z"
                  fill="url(#bottomPocketGrad)"
                  filter="url(#pocketShadow)"
                />
                {/* Double antique gold foil piping */}
                <path
                  d="M0,560 C58,420 124,316 180,256 C236,316 302,420 360,560"
                  fill="none"
                  stroke="#D4B475"
                  strokeOpacity="0.62"
                  strokeWidth="1.5"
                />
                <path
                  d="M14,560 C68,434 128,334 180,276 C232,334 292,434 346,560"
                  fill="none"
                  stroke="#D4B475"
                  strokeOpacity="0.28"
                  strokeWidth="0.9"
                />
              </svg>
              <FloralDecoration corner="bottom-left" surface="terracotta" size="md" priority />
            </div>

            {/* z-50 closed → z-15 open · Couture curved top flap */}
            <div
              ref={flapRef}
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[54%] z-[50] pointer-events-none will-change-transform"
              style={{ transformStyle: 'preserve-3d', transformOrigin: 'top center' }}
            >
              {/* outer burgundy face with curved flap & double gold foil border */}
              <div
                className="absolute inset-0 overflow-hidden rounded-t-[14px]"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <svg
                  viewBox="0 0 360 302"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_12px_18px_rgba(55,22,24,0.4)]"
                >
                  <defs>
                    <linearGradient id="topFlapOuterGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#844145" />
                      <stop offset="60%" stopColor="#652D30" />
                      <stop offset="100%" stopColor="#4D2023" />
                    </linearGradient>
                  </defs>
                  {/* Sweeping curved European couture flap */}
                  <path
                    d="M0,0 C55,148 124,232 180,292 C236,232 305,148 360,0 Z"
                    fill="url(#topFlapOuterGrad)"
                  />
                  {/* Outer champagne-gold foil trim */}
                  <path
                    d="M0,0 C55,148 124,232 180,292 C236,232 305,148 360,0"
                    fill="none"
                    stroke="#D4B475"
                    strokeOpacity="0.72"
                    strokeWidth="1.6"
                  />
                  {/* Inner inset gold hairline trim */}
                  <path
                    d="M16,0 C67,134 130,214 180,270 C230,214 293,134 344,0"
                    fill="none"
                    stroke="#D4B475"
                    strokeOpacity="0.34"
                    strokeWidth="0.9"
                  />
                  {/* Delicate gold crest jewel along the top center */}
                  <path
                    d="M150,18 L170,18 M190,18 L210,18"
                    stroke="#D4B475"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <path
                    d="M180,10 L185,18 L180,26 L175,18 Z"
                    fill="#D4B475"
                    fillOpacity="0.82"
                  />
                </svg>
                <FloralDecoration corner="top-right" surface="terracotta" size="md" priority />
              </div>

              {/* inner liner face.
                  NOTE: this face is mirrored by rotateX(180deg), so the shape is drawn
                  tip-up here — after the flip its wide edge sits on the hinge and its tip
                  points away, exactly matching the outer face. */}
              <div
                className="absolute inset-0"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }}
              >
                <svg
                  viewBox="0 0 360 302"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_-8px_16px_rgba(55,22,24,0.28)]"
                >
                  <defs>
                    <clipPath id="linerClip">
                      <path d="M0,302 C55,154 124,70 180,10 C236,70 305,154 360,302 Z" />
                    </clipPath>
                    {/* lit near the hinge, deeper toward the far tip */}
                    <linearGradient id="topFlapLinerGrad" x1="50%" y1="100%" x2="50%" y2="0%">
                      <stop offset="0%" stopColor="#FBF4E8" />
                      <stop offset="55%" stopColor="#F1E2CB" />
                      <stop offset="100%" stopColor="#DFC7A4" />
                    </linearGradient>
                    {/* fold crease at the hinge */}
                    <linearGradient id="linerCrease" x1="50%" y1="100%" x2="50%" y2="82%">
                      <stop offset="0%" stopColor="#632C2F" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#632C2F" stopOpacity="0" />
                    </linearGradient>
                    {/* side shading so the flap reads as a folded sheet */}
                    <linearGradient id="linerSide" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8A5A2B" stopOpacity="0.16" />
                      <stop offset="22%" stopColor="#8A5A2B" stopOpacity="0" />
                      <stop offset="78%" stopColor="#8A5A2B" stopOpacity="0" />
                      <stop offset="100%" stopColor="#8A5A2B" stopOpacity="0.16" />
                    </linearGradient>
                    {/* classic envelope-liner pattern */}
                    <pattern id="linerPattern" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M12 5 L14.4 12 L12 19 L9.6 12 Z" fill="#B8905A" fillOpacity="0.28" />
                      <circle cx="0" cy="0" r="1.2" fill="#B8905A" fillOpacity="0.3" />
                      <circle cx="24" cy="0" r="1.2" fill="#B8905A" fillOpacity="0.3" />
                      <circle cx="0" cy="24" r="1.2" fill="#B8905A" fillOpacity="0.3" />
                      <circle cx="24" cy="24" r="1.2" fill="#B8905A" fillOpacity="0.3" />
                    </pattern>
                  </defs>

                  <g clipPath="url(#linerClip)">
                    <path
                      d="M0,302 C55,154 124,70 180,10 C236,70 305,154 360,302 Z"
                      fill="url(#topFlapLinerGrad)"
                    />
                    <path
                      d="M16,302 C67,168 130,88 180,32 C230,88 293,168 344,302 Z"
                      fill="url(#linerPattern)"
                    />
                    <path
                      d="M0,302 C55,154 124,70 180,10 C236,70 305,154 360,302 Z"
                      fill="url(#linerSide)"
                    />
                    <rect x="0" y="244" width="360" height="58" fill="url(#linerCrease)" />
                  </g>

                  {/* gold double border following the curved couture flap */}
                  <path
                    d="M16,302 C67,168 130,88 180,32 C230,88 293,168 344,302"
                    fill="none"
                    stroke="#B49A64"
                    strokeOpacity="0.62"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M28,302 C76,180 134,104 180,48 C226,104 284,180 332,302"
                    fill="none"
                    stroke="#B49A64"
                    strokeOpacity="0.34"
                    strokeWidth="0.85"
                  />
                  {/* small gold jewel near the tip */}
                  <path d="M180 62 L186 72 L180 82 L174 72 Z" fill="#C9A45C" fillOpacity="0.75" />
                  <path d="M180 66 L183 72 L180 78 L177 72 Z" fill="#FBF4E8" fillOpacity="0.8" />
                </svg>
              </div>
            </div>

            {/* z-45 · gold dust drifting out of the envelope */}
            <div aria-hidden="true" className="absolute inset-x-0 top-[34%] z-[45] h-0 pointer-events-none">
              {DUST.map((d, i) => (
                <span
                  key={i}
                  data-dust
                  className="absolute rounded-full bg-gradient-to-br from-[#FFF3C9] to-[#D9AE5F] shadow-[0_0_8px_rgba(240,200,120,0.85)]"
                  style={{ left: `${d.left}%`, width: d.size, height: d.size }}
                />
              ))}
            </div>

            {/* z-58 · "Tap me" hint ring (idle) */}
            <div
              ref={hintRingRef}
              aria-hidden="true"
              className="absolute left-1/2 top-[51%] z-[58] h-20 w-20 rounded-full border border-[#F0D9A4] pointer-events-none"
            />

            {/* z-60 · Wax seal at flap junction */}
            <div
              ref={sealRef}
              aria-hidden="true"
              className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-[60] pointer-events-none overflow-hidden rounded-full"
            >
              <FlowerWaxSeal />
              <div
                ref={sealShineRef}
                className="absolute inset-0 opacity-0 bg-gradient-to-r from-transparent via-[#FFF7DF]/70 to-transparent -skew-x-12 pointer-events-none"
              />
            </div>

            {/* z-62 · Break ring + gold sparks */}
            <div
              ref={ringRef}
              aria-hidden="true"
              className="absolute left-1/2 top-[51%] z-[62] h-20 w-20 rounded-full border-2 border-[#EBD197] pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-[51%] z-[62] h-0 w-0 pointer-events-none"
            >
              {SPARKS.map((s, i) => (
                <span
                  key={i}
                  data-spark
                  className="absolute rounded-full bg-gradient-to-br from-[#FFF3C9] to-[#D9AE5F] shadow-[0_0_6px_rgba(240,200,120,0.9)]"
                  style={{
                    width: s.size,
                    height: s.size,
                    left: -s.size / 2,
                    top: -s.size / 2,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tap instruction */}
      <p
        ref={promptRef}
        className="mt-7 font-sans-clean text-[11px] sm:text-xs tracking-[0.26em] uppercase text-[#4E3130]/85 text-center"
      >
        Tap to open your invitation
      </p>
    </div>
  );
};