import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { InvitationCard } from './InvitationCard';
import { FlowerWaxSeal } from './WaxSeal';
import type { WeddingConfig } from '../config/weddingConfig';

interface ClosingSectionProps {
  config: WeddingConfig;
  onReplayEnvelope: () => void;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({
  config,
  onReplayEnvelope,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <InvitationCard
      id="closing"
      corners={['top-left', 'bottom-right']}
      floralSize="md"
      innerClassName="text-center py-16 sm:py-20"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex justify-center mb-6">
          <FlowerWaxSeal className="w-[56px] h-[56px]" />
        </div>

        <h2 className="font-sans-clean text-[11px] sm:text-xs tracking-[0.26em] uppercase text-[#4E2124] max-w-[260px] mx-auto leading-relaxed">
          {config.closingMessage.headline}
        </h2>

        <p className="mx-auto mt-5 max-w-[320px] break-words font-display text-[clamp(1.35rem,6vw,2rem)] leading-tight tracking-[0.06em] uppercase text-[#4E3130]">
          <span className="block">{config.coupleNames.partner1}</span>
          <span className="my-1 block text-[0.85em] italic text-[#632C2F]">&amp;</span>
          <span className="block">{config.coupleNames.partner2}</span>
        </p>

        <p className="mt-4 max-w-[250px] mx-auto font-editorial italic text-sm text-[#4E3130]/80 leading-relaxed">
          {config.closingMessage.subtext}
        </p>

        <div className="mt-9">
          <button
            type="button"
            onClick={onReplayEnvelope}
            className="inline-flex items-center gap-2 font-sans-clean text-[10px] tracking-[0.22em] uppercase text-[#4E3130]/70 hover:text-[#632C2F] underline underline-offset-4 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Replay Envelope</span>
          </button>
        </div>
      </motion.div>
    </InvitationCard>
  );
};
