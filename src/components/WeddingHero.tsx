import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronDown } from 'lucide-react';
import couplePortrait from '../assets/couple-portrait.png';
import coupleHands from '../assets/couple-hands.png';
import { FloralDecoration } from './FloralDecoration';
import type { WeddingConfig } from '../config/weddingConfig';

export type ExperienceStage = 'envelope' | 'unfolding' | 'arrived';

interface WeddingHeroProps {
  config: WeddingConfig;
  stage: ExperienceStage;
  onArrivalComplete: () => void;
}

export const WeddingHero: React.FC<WeddingHeroProps> = ({
  config,
  stage,
  onArrivalComplete,
}) => {
  const hasPlayedRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const cardRef = useRef<HTMLElement>(null);
  const borderRef = useRef<HTMLDivElement>(null);
  const coupleMomentRef = useRef<HTMLDivElement>(null);

  const monogramRef = useRef<HTMLDivElement>(null);
  const familyIntroRef = useRef<HTMLParagraphElement>(null);
  const partner1Ref = useRef<HTMLHeadingElement>(null);
  const ampRef = useRef<HTMLParagraphElement>(null);
  const partner2Ref = useRef<HTMLParagraphElement>(null);
  const inviteLineRef = useRef<HTMLParagraphElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const dateVenueRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  /* ------------------------------------------------------------------ *
   * While the envelope is showing, keep the hero invisible (so its box
   * can still be measured by the envelope) and park every piece of
   * content in its "hidden" start state. Runs before paint, so there is
   * never a flash of content when the envelope hands over.
   * ------------------------------------------------------------------ */
  useLayoutEffect(() => {
    if (stage !== 'envelope') return;

    hasPlayedRef.current = false;
    timelineRef.current?.kill();

    const divider = dividerRef.current;

    gsap.set(cardRef.current, { opacity: 1 });
    gsap.set(
      [
        monogramRef.current,
        familyIntroRef.current,
        ampRef.current,
        inviteLineRef.current,
        dateVenueRef.current,
        quoteRef.current,
        scrollHintRef.current,
      ],
      { opacity: 0, y: 14 }
    );
    gsap.set([partner1Ref.current, partner2Ref.current], {
      opacity: 1,
      y: 0,
      clipPath: 'inset(0 100% 0 0)',
    });
    if (divider) {
      gsap.set(divider.querySelector('[data-dline="l"]'), { scaleX: 0, transformOrigin: '100% 50%' });
      gsap.set(divider.querySelector('[data-dline="r"]'), { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(divider.querySelector('[data-gem]'), { scale: 0, rotation: 45 });
    }
    gsap.set(coupleMomentRef.current, { opacity: 0, y: 14, scale: 0.98 });
    gsap.set(borderRef.current, { opacity: 0 });
  }, [stage]);

  /* ------------------------------------------------------------------ *
   * Hand-off: the envelope's card has just grown to exactly this box,
   * so the paper is already in place. No fold, no fade-in — we only
   * reveal the details on top of it.
   * ------------------------------------------------------------------ */
  useLayoutEffect(() => {
    if (stage !== 'unfolding' || hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    const divider = dividerRef.current;
    const lines = divider?.querySelectorAll('[data-dline]');
    const gem = divider?.querySelector('[data-gem]');

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(
        [
          borderRef.current,
          coupleMomentRef.current,
          monogramRef.current,
          familyIntroRef.current,
          partner1Ref.current,
          ampRef.current,
          partner2Ref.current,
          inviteLineRef.current,
          dateVenueRef.current,
          quoteRef.current,
          scrollHintRef.current,
          ...(lines ? Array.from(lines) : []),
        ],
        { clearProps: 'all' }
      );
      if (gem) gsap.set(gem, { scale: 1, rotation: 45 });
      gsap.fromTo(
        cardRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: 'power2.out', onComplete: onArrivalComplete }
      );
      return;
    }

    const tl = gsap.timeline({ onComplete: onArrivalComplete });
    timelineRef.current = tl;

    // Fine stationery frame and personal photographs reveal before the invitation details.
    tl.to(borderRef.current, { opacity: 1, duration: 0.7, ease: 'power1.out' }, 0);
    tl.to(
      coupleMomentRef.current,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.9,
        ease: 'power2.out',
      },
      0.45
    );

    // typography, in reading order
    tl.to(monogramRef.current, { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' }, 0.25)
      .to(familyIntroRef.current, { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' }, 0.5)
      // names are "inked" left → right, same gesture as on the envelope card
      .to(
        partner1Ref.current,
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.0,
          ease: 'power2.inOut',
        },
        1.05
      )
      .to(ampRef.current, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 1.45)
      .to(
        partner2Ref.current,
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.0,
          ease: 'power2.inOut',
        },
        1.6
      )
      .to(inviteLineRef.current, { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' }, 2.25);

    // ornament grows from the centre
    if (gem) tl.to(gem, { scale: 1, duration: 0.55, ease: 'back.out(2.5)' }, 2.45);
    if (lines) tl.to(lines, { scaleX: 1, duration: 0.7, ease: 'power2.out' }, 2.55);

    tl.to(dateVenueRef.current, { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' }, 2.7)
      .to(quoteRef.current, { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' }, 3)
      .to(scrollHintRef.current, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 3.5);

    return () => {
      tl.kill();
    };
  }, [stage, onArrivalComplete]);

  return (
    <section
      id="invitation"
      ref={cardRef}
      style={{
        perspective: '1200px',
        // hidden (but still laid out) until the envelope hands over
        visibility: stage === 'envelope' ? 'hidden' : 'visible',
      }}
      className="relative"
    >
      {/* Invitation card */}
      <div className="relative overflow-hidden bg-[#FFF9F1] paper-grain border border-[#D5C0A0]/70 shadow-[0_18px_46px_-14px_rgba(71,53,46,0.2)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <FloralDecoration corner="top-left" surface="ivory" size="sm" />
          <FloralDecoration corner="bottom-right" surface="ivory" size="sm" />
        </div>

        {/* Fine inner stationery border frame */}
        <div
          ref={borderRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#B49A64]/35 z-10"
        />

        {/* Invitation Content */}
        <div className="relative z-20 px-7 pt-10 pb-12 text-center sm:px-10 sm:pt-12 sm:pb-14">
          {/* Top Monogram */}
          <div ref={monogramRef} className="mb-6">
            <span className="font-display text-sm tracking-[0.35em] text-[#47352E]/85">
              {config.coupleNames.initials}
            </span>
            <div className="mx-auto mt-3 flex items-center justify-center gap-2">
              <span className="h-px w-8 bg-[#B49A64]/60" />
              <span className="h-1 w-1 rounded-full bg-[#B49A64]" />
              <span className="h-px w-8 bg-[#B49A64]/60" />
            </div>
          </div>

          {/* 1. Family Intro */}
          <p
            ref={familyIntroRef}
            className="font-sans-clean text-[10px] sm:text-[11px] tracking-[0.26em] text-[#47352E]/80 uppercase"
          >
            {config.familyIntro}
          </p>

          {/* Couple portrait with a framed detail from their wedding */}
          <div
            ref={coupleMomentRef}
            className="relative mx-auto my-7 w-full max-w-[330px] pb-5 pr-5 sm:my-8"
          >
            <figure className="overflow-hidden border-[5px] border-[#FFF9F1] bg-[#F6EBDD] shadow-[0_12px_28px_rgba(71,53,46,0.2)] ring-1 ring-[#B49A64]/45">
              <img
                src={couplePortrait}
                alt="The couple together in their wedding attire"
                loading="eager"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-[50%_34%]"
              />
            </figure>
            <figure className="absolute bottom-0 right-0 w-[29%] rotate-[3deg] border-[4px] border-[#FFF9F1] bg-[#F6EBDD] shadow-[0_8px_20px_rgba(71,53,46,0.24)] ring-1 ring-[#B49A64]/60">
              <img
                src={coupleHands}
                alt="The couple's henna-decorated hands and wedding rings"
                loading="eager"
                decoding="async"
                className="aspect-[3/4] w-full object-cover"
              />
            </figure>
          </div>

          {/* 2–4. Couple Names */}
          <div className="my-8 sm:my-10">
            <h1
              ref={partner1Ref}
              className="mx-auto w-fit max-w-full break-words font-display text-[clamp(1.65rem,7vw,2.1rem)] leading-[1.06] font-normal tracking-[0.06em] text-[#47352E] uppercase"
            >
              {config.coupleNames.partner1}
            </h1>
            <p
              ref={ampRef}
              className="font-display italic text-2xl sm:text-3xl text-[#B84F2B] my-2"
            >
              &amp;
            </p>
            <p
              ref={partner2Ref}
              className="mx-auto w-fit max-w-full break-words font-display text-[clamp(1.65rem,7vw,2.1rem)] leading-[1.06] font-normal tracking-[0.06em] text-[#47352E] uppercase"
            >
              {config.coupleNames.partner2}
            </p>
          </div>

          {/* 5. Request the pleasure */}
          <p
            ref={inviteLineRef}
            className="mx-auto mb-6 max-w-[320px] font-sans-clean text-[10px] sm:text-[11px] leading-relaxed tracking-[0.1em] text-[#47352E]/80 uppercase"
          >
            {config.invitationLine}
          </p>

          {/* Fine Ornamental Divider (grows from the centre) */}
          <div
            ref={dividerRef}
            className="mx-auto mb-6 flex items-center justify-center gap-3"
          >
            <span data-dline="l" className="h-px w-12 bg-[#D5C0A0]" />
            <span data-gem className="h-1.5 w-1.5 bg-[#B84F2B]/70" />
            <span data-dline="r" className="h-px w-12 bg-[#D5C0A0]" />
          </div>

          {/* 6. Wedding Date & Venue */}
          <div ref={dateVenueRef} className="space-y-1">
            <p className="font-sans-clean text-[11px] tracking-[0.24em] uppercase text-[#963C23] font-medium">
              {config.displayDate.dayOfWeek}
            </p>
            <p className="font-editorial text-xl sm:text-2xl tracking-[0.06em] text-[#47352E]">
              {config.displayDate.dateText}
            </p>
            <p className="font-sans-clean text-[11px] tracking-[0.2em] uppercase text-[#47352E]/75">
              {config.displayDate.timeText} &middot; {config.venue.name}
            </p>
          </div>

          {/* Blessing Quote */}
          <div ref={quoteRef} className="mt-8 max-w-[260px] mx-auto">
            <p className="font-editorial italic text-[13px] leading-relaxed text-[#47352E]/85">
              {config.blessingQuote.text}
            </p>
            <p className="mt-2 font-sans-clean text-[9px] tracking-[0.24em] uppercase text-[#B49A64]">
              {config.blessingQuote.source}
            </p>
          </div>

          {/* Subtle Scroll Indicator on Arrival */}
          <div
            ref={scrollHintRef}
            className="mt-9 flex flex-col items-center gap-1 text-[#963C23]/75"
          >
            <span className="font-sans-clean text-[9px] tracking-[0.26em] uppercase">
              Scroll to explore
            </span>
            <ChevronDown className="w-3.5 h-3.5 animate-gentle-float" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
};