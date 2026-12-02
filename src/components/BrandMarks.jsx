import { motion, useReducedMotion } from 'framer-motion'
import { NUMERA_EASE } from '../constants/motion'

const ORIGIN_NE =
  'M 34.52 11.78 Q 34.80 11.50 35.20 11.50 L 52.10 11.50 Q 52.50 11.50 52.50 11.90 L 52.50 28.80 Q 52.50 29.20 52.22 29.48 L 42.08 39.62 Q 41.80 39.90 41.80 39.50 L 41.80 22.60 Q 41.80 22.20 41.40 22.20 L 24.50 22.20 Q 24.10 22.20 24.38 21.92 Z'
const ORIGIN_SW =
  'M 29.48 52.22 Q 29.20 52.50 28.80 52.50 L 11.90 52.50 Q 11.50 52.50 11.50 52.10 L 11.50 35.20 Q 11.50 34.80 11.78 34.52 L 21.92 24.38 Q 22.20 24.10 22.20 24.50 L 22.20 41.40 Q 22.20 41.80 22.60 41.80 L 39.50 41.80 Q 39.90 41.80 39.62 42.08 Z'

export function NumeraMark({ size = 24, className = '', animated = false, interactive = false }) {
  const reduced = useReducedMotion()

  if (animated && !reduced) {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
        initial="initial"
        animate="rest"
        whileHover={interactive ? 'hover' : undefined}
      >
        <motion.g
          stroke="currentColor"
          strokeWidth="0.75"
          variants={{
            initial: { opacity: 0.45, scale: 1.15 },
            rest: {
              opacity: 0,
              scale: 1,
              transition: { duration: 0.9, delay: 0.25, ease: NUMERA_EASE },
            },
            hover: {
              opacity: 0.28,
              scale: 1,
              transition: { duration: 0.24, ease: NUMERA_EASE },
            },
          }}
          style={{ transformOrigin: '32px 32px' }}
        >
          <line x1="32" y1="6" x2="32" y2="58" strokeDasharray="2 3" />
          <line x1="6" y1="32" x2="58" y2="32" strokeDasharray="2 3" />
        </motion.g>
        <motion.path
          d={ORIGIN_NE}
          fill="currentColor"
          variants={{
            initial: { opacity: 0.15, x: 9, y: -9 },
            rest: {
              opacity: 1,
              x: 0,
              y: 0,
              transition: { duration: 0.68, ease: NUMERA_EASE },
            },
            hover: {
              opacity: 1,
              x: 1.5,
              y: -1.5,
              transition: { duration: 0.28, ease: NUMERA_EASE },
            },
          }}
        />
        <motion.path
          d={ORIGIN_SW}
          fill="currentColor"
          variants={{
            initial: { opacity: 0.15, x: -9, y: 9 },
            rest: {
              opacity: 1,
              x: 0,
              y: 0,
              transition: { duration: 0.68, delay: 0.06, ease: NUMERA_EASE },
            },
            hover: {
              opacity: 1,
              x: -1.5,
              y: 1.5,
              transition: { duration: 0.28, ease: NUMERA_EASE },
            },
          }}
        />
      </motion.svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d={ORIGIN_NE} fill="currentColor" />
      <path d={ORIGIN_SW} fill="currentColor" />
    </svg>
  )
}
