import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { NUMERA_EASE } from '../../constants/motion'
import { NumeraMark } from '../BrandMarks'

export default function Welcome({ onStart }) {
  return (
    <section className="relative flex-1 flex items-center justify-center px-6 py-16 overflow-hidden bg-canvas">
      <div className="hero-grid-bg" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-xl mx-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: NUMERA_EASE }}
          className="w-16 h-16 rounded-card glass-2 inline-flex items-center justify-center text-fg mb-7"
        >
          <NumeraMark size={36} animated interactive />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: NUMERA_EASE }}
          className="label-ui text-fg-3 mb-3"
        >
          Comparador de Mobilidade
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.14, ease: NUMERA_EASE }}
          className="wordmark text-fg mb-4"
          style={{ fontSize: 'clamp(3rem, 8vw, 4.75rem)' }}
        >
          Mobi
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.2, ease: NUMERA_EASE }}
          className="text-base md:text-lg font-light text-fg-2 leading-relaxed max-w-md mx-auto mb-10"
        >
          Descubra qual modal de transporte cabe melhor no seu bolso comparando ônibus, aplicativos
          e veículo próprio com precisão financeira.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.26, ease: NUMERA_EASE }}
        >
          <button
            type="button"
            onClick={onStart}
            className="min-h-[48px] px-8 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2.5 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <span>Começar</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </section>
  )
}
