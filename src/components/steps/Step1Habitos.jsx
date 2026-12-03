import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowLeft, Route } from 'lucide-react'
import { NUMERA_EASE } from '../../constants/motion'
import { formatNumber } from '../../utils/calculations'

const QUICK_KM = [
  { label: '300 km', value: 300 },
  { label: '500 km', value: 500 },
  { label: '650 km', value: 650 },
  { label: '800 km', value: 800 },
  { label: '1.000 km', value: 1000 },
]

// Avalia expressão com multiplicação (ex: "30*22", "30x22", "650")
// Sem eval: apenas split por * e multiplica
function parseExpr(raw) {
  const s = raw
    .trim()
    .replace(/[xX×\s]/g, '*')
    .replace(/[^0-9.,*]/g, '')

  if (!s) return NaN

  const parts = s.split('*').filter(Boolean)
  let result = 1
  for (const p of parts) {
    const n = parseFloat(p.replace(',', '.'))
    if (isNaN(n)) return NaN
    result *= n
  }
  return result
}

export default function Step1Habitos({ data, onNext, onBack }) {
  const initial = data.kmMensal ?? 650
  const [expr, setExpr] = useState(formatNumber(initial, 0))
  const [kmMensal, setKmMensal] = useState(initial)

  const isValid = kmMensal > 0
  const hasMulti = /[*xX×]/.test(expr)

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9.,*xX× ]/g, '')
    setExpr(raw)
    const parsed = parseExpr(raw)
    if (!isNaN(parsed) && parsed > 0) setKmMensal(Math.round(parsed))
  }

  const handleBlur = () => {
    const parsed = parseExpr(expr)
    if (!isNaN(parsed) && parsed > 0) {
      const km = Math.round(parsed)
      setKmMensal(km)
      setExpr(formatNumber(km, 0))
    } else {
      setExpr(formatNumber(kmMensal, 0))
    }
  }

  const setQuick = (value) => {
    setKmMensal(value)
    setExpr(formatNumber(value, 0))
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-start md:justify-center px-5 md:px-6 py-8 md:py-12">
      <div className="w-full max-w-xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: NUMERA_EASE }}
          className="mb-8"
        >
          <p className="label-ui text-fg-3 mb-2">Passo 1 de 4</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-fg mb-2.5 leading-tight tracking-[-0.02em] max-w-[26ch] text-balance">
            Seu <span className="font-semibold">deslocamento</span>
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed max-w-[52ch] text-pretty">
            Quantos km você percorre por mês? Pode usar multiplicação, ex:{' '}
            <span className="num font-medium text-fg">30 × 22</span> para 30 km/dia × 22 dias.
          </p>
        </motion.div>

        {/* Main input */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: NUMERA_EASE }}
          className="mb-4"
        >
          <label
            htmlFor="km-mensal-input"
            className="flex items-center gap-2 label-ui text-fg-3 mb-2.5"
          >
            <Route size={13} className="text-fg-2" />
            Km por mês
          </label>
          <div
            className={`flex items-center gap-3 rounded-card px-4 py-3 glass-2 transition-[border-color,background-color] duration-200 ease-numera ${
              isValid ? 'border-fg/20' : 'border-fg/10'
            }`}
          >
            <input
              id="km-mensal-input"
              type="text"
              inputMode="decimal"
              placeholder="ex: 650 ou 30×22"
              value={expr}
              onChange={handleChange}
              onBlur={handleBlur}
              autoFocus
              className="flex-1 min-w-0 min-h-[44px] bg-transparent text-2xl font-light text-fg num outline-none tracking-[-0.02em]"
            />
            <span className="text-sm text-fg-3 font-normal shrink-0">km/mês</span>
          </div>
        </motion.div>

        {/* Multiplication preview */}
        {hasMulti && isValid && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: NUMERA_EASE }}
            className="mb-4 px-4 py-3 rounded-field glass-1 border-positive/30 flex items-center justify-between"
          >
            <span className="text-xs text-fg-3 font-medium">Resultado</span>
            <span className="text-base font-semibold text-positive-fg num">
              = {formatNumber(kmMensal, 0)} km/mês
            </span>
          </motion.div>
        )}

        {/* Quick presets */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: NUMERA_EASE }}
          className="mb-8"
        >
          <div className="flex flex-wrap gap-2">
            {QUICK_KM.map(({ label, value }) => {
              const active = kmMensal === value && !hasMulti
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setQuick(value)}
                  className={`min-h-[44px] px-4 rounded-full text-xs font-medium num border cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.97] ${
                    active
                      ? 'bg-accent text-accent-on border-accent'
                      : 'bg-raised text-fg-2 border-fg/12 hover:text-fg hover:bg-sunken'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24, ease: NUMERA_EASE }}
          className="flex gap-3"
        >
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-5 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <ArrowLeft size={16} />
            Voltar
          </button>
          <button
            type="button"
            onClick={() => isValid && onNext({ kmMensal })}
            disabled={!isValid}
            className="min-h-[48px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed flex-1 inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,opacity,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            Escolher meios de transporte
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  )
}
