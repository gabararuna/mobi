import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { NUMERA_EASE } from '../../constants/motion'
import { NumeraMark } from '../BrandMarks'

export default function Welcome({ onStart }) {
  return (
    <section className="relative flex-1 flex items-center justify-center px-5 md:px-6 py-16 overflow-hidden">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 hero-grid-bg pointer-events-none opacity-80"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 45%, transparent 0%, rgb(var(--c-canvas)) 82%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl mx-auto text-center">
        {/* Origem (0, 0) animated mark */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: NUMERA_EASE }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-card glass-2 text-fg mb-7"
        >
          <NumeraMark size={38} animated interactive />
        </motion.div>

        {/* Editorial eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: NUMERA_EASE }}
          className="label-ui text-fg-3 mb-3"
        >
          Comparador de mobilidade
        </motion.p>

        {/* Wordmark display */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.14, ease: NUMERA_EASE }}
          className="wordmark text-fg mb-4"
          style={{ fontSize: 'clamp(3rem, 8vw, 4.75rem)' }}
        >
          Mobi
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.22, ease: NUMERA_EASE }}
          className="text-base md:text-lg font-light text-fg-2 leading-relaxed max-w-md mx-auto mb-9"
        >
          Descubra qual modal de transporte cabe melhor no seu bolso.
          Compare ônibus, aplicativos e veículo próprio com precisão financeira.
        </motion.p>

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.3, ease: NUMERA_EASE }}
          className="flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={onStart}
            className="min-h-[48px] px-8 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2.5 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            Iniciar simulação
            <ArrowRight size={16} />
          </button>

          <a
            href="https://gruponumera.com"
            target="_blank"
            rel="noopener noreferrer"
            className="sm:hidden min-h-[44px] inline-flex items-center text-[11px] font-medium text-fg-3 hover:text-fg transition-colors duration-200 ease-numera"
          >
            Um app Numera
          </a>
        </motion.div>
      </div>
    </section>
  )
}
