import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FloralDecoration } from './FloralDecoration';
import { WaxSeal } from './WaxSeal';

interface EnvelopeOpeningProps {
  coupleInitials: string;
  partner1: string;
  partner2: string;
  onHandoffStart?: () => void;
  onOpenComplete: () => void;
}

interface BurstParticle {
  id: number;
  kind: 'petal' | 'sparkle';
  size: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  peakY: number;
  rotateZ: number;
  rotateX: number;
  rotateY: number;
  delay: number;
  duration: number;
  tint: string;
}

const BURST_PARTICLES: BurstParticle[] = [
  { id: 0, kind: 'petal', size: 20, startX: -18, startY: -10, endX: -145, endY: -195, peakY: -240, rotateZ: -120, rotateX: 65, rotateY: 140, delay: 0.0, duration: 2.1, tint: 'from-[#FFF9F2] to-[#E5B8A8]' },
  { id: 1, kind: 'petal', size: 17, startX: 14, startY: -12, endX: 150, endY: -180, peakY: -230, rotateZ: 135, rotateX: -55, rotateY: -120, delay: 0.06, duration: 2.2, tint: 'from-[#F9DFD2] to-[#D48E78]' },
  { id: 2, kind: 'petal', size: 22, startX: -4, startY: -16, endX: -48, endY: -235, peakY: -275, rotateZ: 85, rotateX: 80, rotateY: 95, delay: 0.1, duration: 2.35, tint: 'from-[#FFFDF9] to-[#E7CBB5]' },
  { id: 3, kind: 'petal', size: 16, startX: 28, startY: -4, endX: 185, endY: -95, peakY: -155, rotateZ: -95, rotateX: 45, rotateY: 160, delay: 0.14, duration: 2.0, tint: 'from-[#FBE5D8] to-[#D6927A]' },
  { id: 4, kind: 'petal', size: 19, startX: -30, startY: -2, endX: -185, endY: -85, peakY: -145, rotateZ: 110, rotateX: -70, rotateY: -110, delay: 0.18, duration: 2.05, tint: 'from-[#FFF9F2] to-[#E4B9A6]' },
  { id: 5, kind: 'petal', size: 15, startX: 8, startY: -18, endX: 78, endY: -225, peakY: -265, rotateZ: -145, rotateX: 60, rotateY: 125, delay: 0.22, duration: 2.25, tint: 'from-[#FFFDF9] to-[#DFBC9C]' },
  { id: 6, kind: 'petal', size: 18, startX: -12, startY: -6, endX: -115, endY: 105, peakY: -55, rotateZ: 165, rotateX: 90, rotateY: -85, delay: 0.28, duration: 2.3, tint: 'from-[#FBE6DA] to-[#D6947D]' },
  { id: 7, kind: 'petal', size: 17, startX: 20, startY: -6, endX: 125, endY: 100, peakY: -50, rotateZ: -155, rotateX: -85, rotateY: 105, delay: 0.32, duration: 2.3, tint: 'from-[#FFF9F2] to-[#E6BFA9]' },
  { id: 8, kind: 'sparkle', size: 8, startX: -10, startY: -14, endX: -110, endY: -170, peakY: -205, rotateZ: 180, rotateX: 0, rotateY: 0, delay: 0.02, duration: 1.65, tint: '#D8A94B' },
  { id: 9, kind: 'sparkle', size: 7, startX: 12, startY: -15, endX: 125, endY: -155, peakY: -190, rotateZ: -180, rotateX: 0, rotateY: 0, delay: 0.08, duration: 1.75, tint: '#E8BE65' },
  { id: 10, kind: 'sparkle', size: 9, startX: 0, startY: -18, endX: 20, endY: -215, peakY: -245, rotateZ: 140, rotateX: 0, rotateY: 0, delay: 0.12, duration: 1.85, tint: '#C9963A' },
  { id: 11, kind: 'sparkle', size: 6, startX: -24, startY: -8, endX: -155, endY: -110, peakY: -145, rotateZ: -120, rotateX: 0, rotateY: 0, delay: 0.16, duration: 1.6, tint: '#E5B85D' },
  { id: 12, kind: 'sparkle', size: 7, startX: 24, startY: -8, endX: 155, endY: -105, peakY: -140, rotateZ: 150, rotateX: 0, rotateY: 0, delay: 0.2, duration: 1.7, tint: '#C89538' },
  { id: 13, kind: 'sparkle', size: 6, startX: -6, startY: -12, endX: -68, endY: -195, peakY: -225, rotateZ: 90, rotateX: 0, rotateY: 0, delay: 0.24, duration: 1.8, tint: '#EBC672' },
];

const AMBIENT_DUST = [
  { left: '14%', top: '22%', size: 4, delay: 0, duration: 5.2 },
  { left: '82%', top: '18%', size: 5, delay: 1.1, duration: 6.1 },
  { left: '24%', top: '76%', size: 3.5, delay: 0.6, duration: 5.8 },
  { left: '78%', top: '72%', size: 4.5, delay: 1.8, duration: 6.4 },
  { left: '50%', top: '14%', size: 3.5, delay: 2.2, duration: 5.5 },
  { left: '9%', top: '52%', size: 4, delay: 0.9, duration: 6.0 },
  { left: '91%', top: '48%', size: 3.5, delay: 1.5, duration: 5.7 },
];

export const EnvelopeOpening: React.FC<EnvelopeOpeningProps> = ({
  coupleInitials,
  partner1,
  partner2,
  onHandoffStart,
  onOpenComplete,
}) => {
  const [isOpening, setIsOpening] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const ambientGlowRef = useRef<HTMLDivElement>(null);
  const floatWrapperRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);
  const tiltStageRef = useRef<HTMLDivElement>(null);

  const backWallRef = useRef<HTMLDivElement>(null);
  const innerGlowRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cardSheenRef = useRef<HTMLDivElement>(null);
  const cardContentRef = useRef<HTMLDivElement>(null);
  const leftFoldRef = useRef<HTMLDivElement>(null);
  const rightFoldRef = useRef<HTMLDivElement>(null);
  const frontPocketRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);

  const ribbonHLeftRef = useRef<HTMLDivElement>(null);
  const ribbonHRightRef = useRef<HTMLDivElement>(null);
  const ribbonVTopRef = useRef<HTMLDivElement>(null);
  const ribbonVBottomRef = useRef<HTMLDivElement>(null);
  const ribbonBowRef = useRef<HTMLDivElement>(null);

  const sealHaloRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const sealShineRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLParagraphElement>(null);

  const particleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dustRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const idleTweensRef = useRef<gsap.core.Animation[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const quickTiltXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickTiltYRef = useRef<gsap.QuickToFunc | null>(null);

  // Set up GSAP idle animations, 3D hover parallax, and entrance
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      // Deterministic 3D depth separation so layers never Z-fight while tilting
      gsap.set(backWallRef.current, { z: -6 });
      gsap.set(innerGlowRef.current, { z: -4, opacity: 0, scale: 0.75 });
      gsap.set(cardRef.current, { z: 0 });
      gsap.set([leftFoldRef.current, rightFoldRef.current], { z: 3 });
      gsap.set(frontPocketRef.current, { z: 6 });
      gsap.set(flapRef.current, { z: 8, rotateX: 0 });
      gsap.set(
        [
          ribbonHLeftRef.current,
          ribbonHRightRef.current,
          ribbonVTopRef.current,
          ribbonVBottomRef.current,
          ribbonBowRef.current,
        ],
        { z: 10 }
      );
      gsap.set(sealHaloRef.current, { z: 11, opacity: 0, scale: 0.7 });
      gsap.set(sealRef.current, { z: 14 });

      if (prefersReducedMotion) return;

      // Graceful initial entrance of the sealed envelope
      gsap.from(floatWrapperRef.current, {
        y: 22,
        opacity: 0,
        scale: 0.96,
        duration: 0.95,
        ease: 'power3.out',
      });
      gsap.from(promptRef.current, {
        opacity: 0,
        y: 10,
        duration: 0.8,
        delay: 0.35,
        ease: 'power2.out',
      });

      // Silky GSAP idle levitation + living shadow
      const floatTween = gsap.to(floatWrapperRef.current, {
        y: -7,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.95,
      });

      const shadowTween = gsap.to(floorShadowRef.current, {
        scaleX: 0.92,
        opacity: 0.42,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.95,
      });

      // Periodic antique-gold sheen sweep over the wax seal while idle
      const idleShine = gsap.timeline({ repeat: -1, repeatDelay: 3.2, delay: 1.4 });
      idleShine.fromTo(
        sealShineRef.current,
        { xPercent: -140, opacity: 0 },
        { xPercent: 150, opacity: 0.65, duration: 0.85, ease: 'power1.inOut' }
      );

      // Ambient drifting golden dust motes
      const dustTweens: gsap.core.Animation[] = [];
      dustRefs.current.forEach((el, i) => {
        if (!el) return;
        const cfg = AMBIENT_DUST[i];
        gsap.set(el, { opacity: 0 });
        const dTl = gsap.timeline({ repeat: -1, delay: cfg.delay });
        dTl
          .to(el, {
            opacity: 0.55,
            y: -18,
            x: i % 2 === 0 ? 10 : -10,
            duration: cfg.duration * 0.5,
            ease: 'sine.inOut',
          })
          .to(el, {
            opacity: 0,
            y: -36,
            x: i % 2 === 0 ? -6 : 6,
            duration: cfg.duration * 0.5,
            ease: 'sine.inOut',
          });
        dustTweens.push(dTl);
      });

      idleTweensRef.current = [floatTween, shadowTween, idleShine, ...dustTweens];

      // Smooth pointer-driven 3D tilt (desktop) — use canonical GSAP rotationX/Y for quickTo
      if (tiltStageRef.current) {
        gsap.set(tiltStageRef.current, { rotationX: 0, rotationY: 0 });
        quickTiltXRef.current = gsap.quickTo(tiltStageRef.current, 'rotationX', {
          duration: 0.55,
          ease: 'power3.out',
        });
        quickTiltYRef.current = gsap.quickTo(tiltStageRef.current, 'rotationY', {
          duration: 0.55,
          ease: 'power3.out',
        });
      }
    }, containerRef);

    return () => {
      timelineRef.current?.kill();
      idleTweensRef.current.forEach((tw) => tw.kill());
      ctx.revert();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpening || e.pointerType !== 'mouse') return;
    if (!tiltStageRef.current || !quickTiltXRef.current || !quickTiltYRef.current) return;

    const rect = tiltStageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    quickTiltYRef.current(nx * 10);
    quickTiltXRef.current(-ny * 8);
  };

  const handlePointerLeave = () => {
    if (isOpening) return;
    quickTiltXRef.current?.(0);
    quickTiltYRef.current?.(0);
  };

  const handleSealHover = (hovering: boolean) => {
    if (isOpening) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    gsap.to(sealRef.current, {
      scale: hovering ? 1.06 : 1,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sealHaloRef.current, {
      opacity: hovering ? 0.55 : 0,
      scale: hovering ? 1.15 : 0.7,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);

    // Stop idle animations smoothly
    idleTweensRef.current.forEach((tw) => tw.kill());
    idleTweensRef.current = [];

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onHandoffStart?.();
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: onOpenComplete,
      });
      return;
    }

    const envelopeShell = [
      backWallRef.current,
      innerGlowRef.current,
      leftFoldRef.current,
      rightFoldRef.current,
      frontPocketRef.current,
      flapRef.current,
    ];

    const tl = gsap.timeline({
      onComplete: onOpenComplete,
    });
    timelineRef.current = tl;

    // =========================================================================
    // ACT I — TACTILE PRESS, SEAL UNFASTENING & SILK RIBBON RELEASE (0.0s – 0.95s)
    // =========================================================================

    // Center any idle float / pointer tilt cleanly
    tl.to(
      floatWrapperRef.current,
      { y: 0, duration: 0.3, ease: 'power2.out' },
      0
    );
    tl.to(
      tiltStageRef.current,
      { rotationY: 0, rotationX: 3.5, scale: 0.975, duration: 0.22, ease: 'power2.out' },
      0
    );

    // Tap prompt dissolves delicately upward
    tl.to(
      promptRef.current,
      {
        opacity: 0,
        y: -8,
        letterSpacing: '0.34em',
        duration: 0.35,
        ease: 'power2.in',
      },
      0
    );

    // Bright specular gleam sweeps across the antique-gold wax seal
    tl.fromTo(
      sealShineRef.current,
      { xPercent: -140, opacity: 0 },
      { xPercent: 160, opacity: 0.9, duration: 0.45, ease: 'power2.inOut' },
      0.04
    );

    // Expanding golden halo ripple from behind the wax seal
    tl.fromTo(
      sealHaloRef.current,
      { scale: 0.65, opacity: 0.85 },
      { scale: 2.3, opacity: 0, duration: 0.72, ease: 'power3.out' },
      0.12
    );

    // Wax seal tactile press -> 3D coin-peel lift off the paper
    tl.to(
      sealRef.current,
      { scale: 0.92, duration: 0.14, ease: 'power2.out' },
      0.06
    ).to(
      sealRef.current,
      {
        y: -30,
        z: 42,
        rotateX: -42,
        rotateZ: -16,
        scale: 1.12,
        opacity: 0,
        duration: 0.56,
        ease: 'power3.inOut',
      },
      0.22
    );

    // Silk ribbon bow & satin bands gracefully untie and glide apart
    tl.to(
      ribbonBowRef.current,
      {
        scale: 1.18,
        y: -12,
        opacity: 0,
        duration: 0.42,
        ease: 'power2.out',
      },
      0.24
    );
    tl.to(
      ribbonHLeftRef.current,
      {
        xPercent: -115,
        scaleX: 0.35,
        opacity: 0,
        duration: 0.62,
        ease: 'power3.inOut',
        transformOrigin: 'left center',
      },
      0.26
    );
    tl.to(
      ribbonHRightRef.current,
      {
        xPercent: 115,
        scaleX: 0.35,
        opacity: 0,
        duration: 0.62,
        ease: 'power3.inOut',
        transformOrigin: 'right center',
      },
      0.26
    );
    tl.to(
      ribbonVTopRef.current,
      {
        yPercent: -115,
        scaleY: 0.35,
        opacity: 0,
        duration: 0.58,
        ease: 'power3.inOut',
        transformOrigin: 'top center',
      },
      0.28
    );
    tl.to(
      ribbonVBottomRef.current,
      {
        yPercent: 115,
        scaleY: 0.35,
        opacity: 0,
        duration: 0.58,
        ease: 'power3.inOut',
        transformOrigin: 'bottom center',
      },
      0.28
    );

    // =========================================================================
    // ACT II — 3D STAGE TILT, COUTURE FLAP BLOOM & GOLDEN PETAL BURST (0.62s – 2.05s)
    // =========================================================================

    // Envelope rebounds smoothly and glides slightly down so the opened flap stays framed in view
    tl.to(
      tiltStageRef.current,
      {
        scale: 0.96,
        rotationX: 10,
        y: 68,
        duration: 0.9,
        ease: 'power2.inOut',
      },
      0.55
    );

    // Warm golden ambient light swells behind the envelope
    tl.to(
      ambientGlowRef.current,
      {
        opacity: 0.9,
        scale: 1.18,
        duration: 1.2,
        ease: 'power2.out',
      },
      0.7
    );

    // Top triangular flap hinges open smoothly around top crease
    tl.to(
      flapRef.current,
      {
        rotateX: 180,
        duration: 1.18,
        ease: 'power3.inOut',
        transformOrigin: 'top center',
      },
      0.66
    );

    // Mid-rotation (~90deg): drop flap behind invitation card so card emerges cleanly in front of liner
    tl.set(flapRef.current, { zIndex: 15, z: -3 }, 1.22);

    // Warm champagne-gold glow blooms from inside the opened envelope pocket
    tl.to(
      innerGlowRef.current,
      {
        opacity: 0.95,
        scale: 1.05,
        duration: 0.85,
        ease: 'power2.out',
      },
      1.05
    );

    // Left & right side folds subtly wing outward in 3D without breaking corner seams
    tl.to(
      leftFoldRef.current,
      {
        rotateY: -9,
        duration: 0.95,
        ease: 'power2.out',
        transformOrigin: 'left center',
      },
      1.12
    );
    tl.to(
      rightFoldRef.current,
      {
        rotateY: 9,
        duration: 0.95,
        ease: 'power2.out',
        transformOrigin: 'right center',
      },
      1.12
    );

    // GSAP-choreographed petals & gold-leaf sparkles rising organically from the envelope mouth
    particleRefs.current.forEach((el, idx) => {
      if (!el) return;
      const p = BURST_PARTICLES[idx];
      const startTime = 1.18 + p.delay;

      tl.set(
        el,
        {
          x: p.startX,
          y: p.startY,
          scale: 0.25,
          opacity: 0,
          rotateZ: 0,
          rotateX: 0,
          rotateY: 0,
        },
        startTime
      );

      // Rising arc with graceful tumble
      tl.to(
        el,
        {
          opacity: p.kind === 'sparkle' ? 0.95 : 0.92,
          scale: 1,
          x: p.endX * 0.55,
          y: p.peakY,
          rotateZ: p.rotateZ * 0.55,
          rotateX: p.rotateX * 0.6,
          rotateY: p.rotateY * 0.6,
          duration: p.duration * 0.45,
          ease: 'power2.out',
        },
        startTime
      ).to(
        el,
        {
          opacity: 0,
          scale: p.kind === 'sparkle' ? 0.2 : 0.78,
          x: p.endX,
          y: p.endY,
          rotateZ: p.rotateZ,
          rotateX: p.rotateX,
          rotateY: p.rotateY,
          duration: p.duration * 0.55,
          ease: 'sine.inOut',
        },
        startTime + p.duration * 0.45
      );
    });

    // =========================================================================
    // ACT III — LEVITATING CARD PRESENTATION & GOLDEN SHEEN (1.58s – 3.05s)
    // =========================================================================

    // Stage levels back toward viewer as the card rises
    tl.to(
      tiltStageRef.current,
      {
        scale: 1,
        rotationX: 2,
        y: 28,
        duration: 1.25,
        ease: 'power2.out',
      },
      1.6
    );

    // Invitation card glides smoothly upward out of the pocket (kept within viewport bounds)
    tl.to(
      cardRef.current,
      {
        yPercent: -18,
        scale: 1.02,
        duration: 1.35,
        ease: 'power3.out',
      },
      1.58
    );

    // Envelope shell counter-glides downward with cinematic parallax depth
    tl.to(
      envelopeShell,
      {
        y: 138,
        duration: 1.35,
        ease: 'power3.out',
      },
      1.58
    );

    // Floor shadow softens as the envelope descends
    tl.to(
      floorShadowRef.current,
      {
        y: 95,
        scaleX: 0.82,
        opacity: 0.22,
        duration: 1.35,
        ease: 'power2.out',
      },
      1.58
    );

    // Champagne-gold diagonal sheen sweeps across the emerging ivory card
    tl.fromTo(
      cardSheenRef.current,
      { xPercent: -135, opacity: 0 },
      {
        xPercent: 145,
        opacity: 0.75,
        duration: 0.95,
        ease: 'power2.inOut',
      },
      2.05
    );

    // Subtle crisp focus lift on card typography
    tl.fromTo(
      cardContentRef.current,
      { scale: 0.96, opacity: 0.85 },
      { scale: 1, opacity: 1, duration: 0.85, ease: 'power2.out' },
      1.85
    );

    // =========================================================================
    // ACT IV — ENVELOPE DEPARTURE & SEAMLESS HERO HANDOFF (2.92s – 4.15s)
    // =========================================================================

    // Opened terracotta envelope glides away downward and recedes gently
    tl.to(
      envelopeShell,
      {
        y: 270,
        scale: 0.88,
        opacity: 0,
        duration: 0.88,
        ease: 'power2.inOut',
      },
      2.92
    );

    tl.to(
      floorShadowRef.current,
      {
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
      },
      2.92
    );

    // Invitation card settles smoothly into the centered Hero frame
    tl.to(
      cardRef.current,
      {
        yPercent: 0,
        y: 0,
        z: 0,
        scale: 1.04,
        duration: 0.88,
        ease: 'power3.inOut',
      },
      2.92
    );

    // Smoothly begin hero reveal underneath as the overlay crossfades out (zero blank gap)
    if (onHandoffStart) {
      tl.call(onHandoffStart, undefined, 3.68);
    }

    // Smooth crossfade out into WeddingHero
    tl.to(
      containerRef.current,
      {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
      },
      3.72
    );
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-5 py-8"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #F5E9D9 0%, #E7D5BE 56%, #D7BF9F 100%)',
      }}
    >
      {/* Warm candlelit radial aura behind envelope */}
      <div
        ref={ambientGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute w-[min(92vw,520px)] aspect-square rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,218,0.85) 0%, rgba(232,199,144,0.28) 44%, rgba(215,191,159,0) 72%)',
        }}
      />

      {/* Ambient drifting gold dust motes */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-[5]">
        {AMBIENT_DUST.map((mote, i) => (
          <span
            key={i}
            ref={(el) => {
              dustRefs.current[i] = el;
            }}
            className="absolute rounded-full bg-[#D8B66E] shadow-[0_0_8px_rgba(216,182,110,0.8)]"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
            }}
          />
        ))}
      </div>

      {/* Idle Levitation Wrapper */}
      <div
        ref={floatWrapperRef}
        className="relative z-10 w-[min(84vw,344px)] sm:w-[372px] aspect-[9/14]"
      >
        {/* Grounded Living Floor Shadow */}
        <div
          ref={floorShadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 left-[8%] right-[8%] h-10 rounded-full opacity-55 blur-xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(62,25,12,0.55) 0%, rgba(62,25,12,0) 72%)',
          }}
        />

        {/* 3D Perspective Viewport */}
        <div
          className="relative w-full h-full"
          style={{ perspective: '1300px' }}
        >
          {/* 3D Tilting Envelope Stage */}
          <div
            ref={tiltStageRef}
            className="relative w-full h-full will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Accessible Trigger Button */}
            {!isOpening && (
              <button
                type="button"
                onClick={handleOpen}
                onMouseEnter={() => handleSealHover(true)}
                onMouseLeave={() => handleSealHover(false)}
                aria-label={`Tap to open wedding invitation for ${partner1} and ${partner2}`}
                className="group absolute inset-0 z-[70] cursor-pointer rounded-[4px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#47352E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E7D5BE]"
              />
            )}

            {/* Layer 1: Envelope Back Wall (z-10) */}
            <div
              ref={backWallRef}
              aria-hidden="true"
              className="absolute inset-0 z-[10] rounded-[4px] bg-[#8E3519] paper-grain shadow-[0_24px_60px_-15px_rgba(62,25,12,0.48),0_4px_16px_rgba(62,25,12,0.22)]"
            />

            {/* Layer 1.5: Warm Champagne-Gold Interior Glow (blooms when flap opens) */}
            <div
              ref={innerGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-2 h-[52%] z-[14] rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 45%, rgba(255,244,210,0.92) 0%, rgba(226,188,118,0.45) 55%, rgba(226,188,118,0) 82%)',
              }}
            />

            {/* Layer 2: Invitation Card (z-20: rises smoothly from inside pocket) */}
            <div
              ref={cardRef}
              aria-hidden="true"
              className="absolute inset-x-3.5 top-6 bottom-5 z-[20] rounded-[2px] bg-[#FFF9F1] paper-grain border border-[#D5C0A0] shadow-[0_16px_38px_rgba(62,25,12,0.24)] flex flex-col items-center justify-center px-6 text-center overflow-hidden will-change-transform"
            >
              <div className="absolute inset-2.5 border border-[#B49A64]/40 pointer-events-none" />
              <FloralDecoration corner="top-left" surface="ivory" size="sm" />
              <FloralDecoration corner="bottom-right" surface="ivory" size="sm" />

              {/* Diagonal champagne-gold light sheen sweeping across emerging card */}
              <div
                ref={cardSheenRef}
                className="pointer-events-none absolute inset-y-0 -inset-x-1/2 opacity-0 bg-gradient-to-r from-transparent via-[#FFF6DC]/75 to-transparent -skew-x-12 z-20"
              />

              <div ref={cardContentRef} className="relative z-10 flex flex-col items-center">
                <p className="font-sans-clean text-[9px] tracking-[0.28em] text-[#47352E]/70 uppercase mb-3">
                  {coupleInitials}
                </p>
                <p className="font-display text-3xl tracking-[0.14em] text-[#47352E] uppercase">
                  {partner1}
                </p>
                <span className="font-display italic text-xl text-[#B84F2B] my-1">
                  &amp;
                </span>
                <p className="font-display text-3xl tracking-[0.14em] text-[#47352E] uppercase">
                  {partner2}
                </p>
              </div>
            </div>

            {/* Layer 3a: Left Envelope Wing Fold (z-28) */}
            <div
              ref={leftFoldRef}
              aria-hidden="true"
              className="absolute inset-0 z-[28] rounded-[4px] overflow-hidden pointer-events-none will-change-transform"
            >
              <svg
                viewBox="0 0 360 560"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <defs>
                  <linearGradient id="leftFoldGrad" x1="0%" y1="0%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#B84F2B" />
                    <stop offset="100%" stopColor="#9E3C1D" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 184,280 0,560" fill="url(#leftFoldGrad)" />
              </svg>
            </div>

            {/* Layer 3b: Right Envelope Wing Fold (z-29) */}
            <div
              ref={rightFoldRef}
              aria-hidden="true"
              className="absolute inset-0 z-[29] rounded-[4px] overflow-hidden pointer-events-none will-change-transform"
            >
              <svg
                viewBox="0 0 360 560"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <defs>
                  <linearGradient id="rightFoldGrad" x1="100%" y1="0%" x2="0%" y2="50%">
                    <stop offset="0%" stopColor="#B44B27" />
                    <stop offset="100%" stopColor="#98381A" />
                  </linearGradient>
                </defs>
                <polygon points="360,0 176,280 360,560" fill="url(#rightFoldGrad)" />
              </svg>
            </div>

            {/* Layer 4: Bottom Front Pocket + Corner Floral (z-40) */}
            <div
              ref={frontPocketRef}
              aria-hidden="true"
              className="absolute inset-0 z-[40] rounded-[4px] overflow-hidden pointer-events-none will-change-transform"
            >
              <svg
                viewBox="0 0 360 560"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <defs>
                  <linearGradient id="bottomPocketGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#BC532F" />
                    <stop offset="100%" stopColor="#9A3B1D" />
                  </linearGradient>
                  <filter id="pocketShadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="-3" stdDeviation="4" floodColor="#3A1206" floodOpacity="0.34" />
                  </filter>
                </defs>
                <polygon
                  points="0,560 180,256 360,560"
                  fill="url(#bottomPocketGrad)"
                  filter="url(#pocketShadow)"
                />
              </svg>
              <FloralDecoration corner="bottom-left" surface="terracotta" size="lg" />
            </div>

            {/* Layer 5: Top Envelope Flap (z-50 closed -> z-15 open) */}
            <div
              ref={flapRef}
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[54%] z-[50] pointer-events-none will-change-transform"
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: 'top center',
              }}
            >
              {/* Outer Terracotta Face */}
              <div
                className="absolute inset-0 overflow-hidden rounded-t-[4px]"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <svg
                  viewBox="0 0 360 302"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_10px_16px_rgba(45,14,5,0.34)]"
                >
                  <defs>
                    <linearGradient id="topFlapOuterGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#C15632" />
                      <stop offset="70%" stopColor="#B14725" />
                      <stop offset="100%" stopColor="#9F3D1E" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,0 360,0 180,292" fill="url(#topFlapOuterGrad)" />
                  <polyline
                    points="0,0 180,292 360,0"
                    fill="none"
                    stroke="#E08B67"
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                  />
                </svg>
                <FloralDecoration corner="top-right" surface="terracotta" size="lg" />
              </div>

              {/* Inner Champagne-Ivory Gold-Trimmed Liner Face */}
              <div
                className="absolute inset-0"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateX(180deg)',
                }}
              >
                <svg
                  viewBox="0 0 360 302"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_-6px_14px_rgba(45,14,5,0.22)]"
                >
                  <defs>
                    <linearGradient id="topFlapLinerGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#EDE0CC" />
                      <stop offset="65%" stopColor="#F8EFE2" />
                      <stop offset="100%" stopColor="#FFF9F0" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,0 360,0 180,292" fill="url(#topFlapLinerGrad)" />
                  <polyline
                    points="12,0 180,276 348,0"
                    fill="none"
                    stroke="#B49A64"
                    strokeOpacity="0.48"
                    strokeWidth="1.2"
                  />
                  <polyline
                    points="22,0 180,260 338,0"
                    fill="none"
                    stroke="#B49A64"
                    strokeOpacity="0.22"
                    strokeWidth="0.8"
                  />
                </svg>
              </div>
            </div>

            {/* Layer 6: Satin Champagne Silk Ribbon Bands (z-55, unties on tap) */}
            {/* Horizontal Left Band */}
            <div
              ref={ribbonHLeftRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-[51%] -translate-y-1/2 w-[50%] h-[14px] z-[55] shadow-[0_3px_8px_rgba(42,16,6,0.28)]"
              style={{
                background:
                  'linear-gradient(180deg, #E8D5B4 0%, #F7EBDA 38%, #D5BA8F 72%, #B99864 100%)',
              }}
            />
            {/* Horizontal Right Band */}
            <div
              ref={ribbonHRightRef}
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-[51%] -translate-y-1/2 w-[50%] h-[14px] z-[55] shadow-[0_3px_8px_rgba(42,16,6,0.28)]"
              style={{
                background:
                  'linear-gradient(180deg, #E8D5B4 0%, #F7EBDA 38%, #D5BA8F 72%, #B99864 100%)',
              }}
            />
            {/* Vertical Top Band */}
            <div
              ref={ribbonVTopRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 h-[51%] w-[14px] z-[54] shadow-[2px_0_8px_rgba(42,16,6,0.24)]"
              style={{
                background:
                  'linear-gradient(90deg, #B99864 0%, #DFC8A0 30%, #F8EEDD 52%, #D4B98C 78%, #A88754 100%)',
              }}
            />
            {/* Vertical Bottom Band */}
            <div
              ref={ribbonVBottomRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-0 h-[49%] w-[14px] z-[54] shadow-[2px_0_8px_rgba(42,16,6,0.24)]"
              style={{
                background:
                  'linear-gradient(90deg, #B99864 0%, #DFC8A0 30%, #F8EEDD 52%, #D4B98C 78%, #A88754 100%)',
              }}
            />

            {/* Delicate Draped Silk Ribbon Tails tucked behind Wax Seal */}
            <div
              ref={ribbonBowRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-[56] w-28 h-28"
            >
              <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_4px_6px_rgba(45,16,6,0.28)]">
                <defs>
                  <linearGradient id="ribbonTailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F6E9D4" />
                    <stop offset="55%" stopColor="#D8BE94" />
                    <stop offset="100%" stopColor="#B6945E" />
                  </linearGradient>
                </defs>
                {/* Left soft draped ribbon tail */}
                <path
                  d="M58,64 C46,76 34,92 22,108 L33,104 L36,113 C46,96 55,81 62,68 Z"
                  fill="url(#ribbonTailGrad)"
                />
                {/* Right soft draped ribbon tail */}
                <path
                  d="M62,64 C74,76 86,92 98,108 L87,104 L84,113 C74,96 65,81 58,68 Z"
                  fill="url(#ribbonTailGrad)"
                />
              </svg>
            </div>

            {/* Layer 6.5: Golden Halo Ring behind Wax Seal */}
            <div
              ref={sealHaloRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-[58] w-[84px] h-[84px] rounded-full border-2 border-[#E6CA85]/80 shadow-[0_0_24px_rgba(230,202,133,0.75)]"
            />

            {/* Layer 7: Embossed Antique-Gold Wax Seal (z-60) */}
            <div
              ref={sealRef}
              aria-hidden="true"
              className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-[60] pointer-events-none overflow-hidden rounded-full will-change-transform"
            >
              <WaxSeal initials={coupleInitials.replace(/\s*\|\s*/, '&')} size="md" interactive={false} />
              {/* Specular highlight sweep overlay */}
              <div
                ref={sealShineRef}
                className="absolute inset-0 opacity-0 bg-gradient-to-r from-transparent via-[#FFF8E2]/80 to-transparent -skew-x-12 pointer-events-none"
              />
            </div>

            {/* Layer 8: GSAP-Choreographed Botanical Petals & Gold Leaf Burst (z-65) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[34%] z-[65]"
            >
              {BURST_PARTICLES.map((p, idx) =>
                p.kind === 'petal' ? (
                  <span
                    key={p.id}
                    ref={(el) => {
                      particleRefs.current[idx] = el;
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 opacity-0 rounded-[68%_32%_62%_38%/60%_42%_58%_40%] bg-gradient-to-br ${p.tint} shadow-[0_4px_10px_rgba(62,25,12,0.16)] will-change-transform`}
                    style={{
                      width: `${p.size}px`,
                      height: `${Math.round(p.size * 1.32)}px`,
                    }}
                  />
                ) : (
                  <span
                    key={p.id}
                    ref={(el) => {
                      particleRefs.current[idx] = el;
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 opacity-0 rotate-45 rounded-[1px] shadow-[0_0_10px_rgba(232,199,122,0.9)] will-change-transform"
                    style={{
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: p.tint,
                    }}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle tap instruction */}
      <p
        ref={promptRef}
        className="relative z-10 mt-9 font-sans-clean text-[11px] sm:text-xs tracking-[0.26em] uppercase text-[#47352E]/85 text-center"
      >
        Tap the seal to open your invitation
      </p>
    </div>
  );
};
