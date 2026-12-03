import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft, Bus, Car, Bike, Zap, ChevronDown } from 'lucide-react'
import { NUMERA_EASE } from '../../constants/motion'

// ─── NumericInput ─────────────────────────────────────────────────────────────
// Formata números com separador de milhar no blur (ex: 75000 → "75.000").
// Aceita vírgula como decimal; remove pontos ao parsear (são separadores de milhar).

function parseFromDisplay(str) {
  if (!str) return NaN
  return parseFloat(str.replace(/\./g, '').replace(',', '.'))
}

function formatForDisplay(n) {
  if (n == null || isNaN(n) || n === 0) return ''
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n)
}

function NumericInput({ id, number, onChange, placeholder = '0', className = '', ...rest }) {
  const [str, setStr] = useState(() => (number ? formatForDisplay(number) : ''))

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9,.]/g, '')
    setStr(raw)
    const parsed = parseFromDisplay(raw)
    if (!isNaN(parsed)) onChange(parsed)
  }

  const handleBlur = () => {
    const parsed = parseFromDisplay(str)
    if (isNaN(parsed) || parsed === 0) {
      setStr('')
      onChange(0)
    } else {
      setStr(formatForDisplay(parsed))
      onChange(parsed)
    }
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      value={str}
      placeholder={placeholder}
      onChange={handleChange}
      onBlur={handleBlur}
      className={`min-h-[44px] bg-transparent text-base text-fg text-right num outline-none ${className}`}
      {...rest}
    />
  )
}

// ─── InputRow ─────────────────────────────────────────────────────────────────
function InputRow({ label, number, onChange, suffix, prefix, hint }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-fg/8 last:border-b-0">
      <div className="min-w-0">
        <span className="text-sm text-fg-2 font-normal">{label}</span>
        {hint && <p className="text-xs text-fg-3 font-light mt-0.5">{hint}</p>}
      </div>
      <div className="flex items-center gap-1.5 shrink-0 px-3 rounded-field bg-sunken/70 border border-fg/10 focus-within:border-fg/35 transition-[border-color] duration-150 ease-numera">
        {prefix && <span className="text-xs text-fg-3">{prefix}</span>}
        <NumericInput number={number} onChange={onChange} className="w-20" aria-label={label} />
        {suffix && <span className="text-xs text-fg-3 text-left shrink-0">{suffix}</span>}
      </div>
    </div>
  )
}

// ─── Ícone do cenário ─────────────────────────────────────────────────────────
function CenarioIcon({ tipo, subtipo }) {
  if (tipo === 'onibus') return <Bus size={16} />
  if (tipo === 'uberCarro') return <Zap size={16} />
  if (tipo === 'uberMoto') return <Zap size={16} />
  if (tipo === 'veiculo') {
    return subtipo === 'carro' ? <Car size={16} /> : <Bike size={16} />
  }
  return null
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="min-h-[44px] px-1 inline-flex items-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-fg/40 rounded-full"
    >
      <span
        className={`relative inline-flex items-center w-11 h-6 rounded-full border transition-[background-color,border-color] duration-200 ease-numera ${
          checked
            ? 'bg-accent border-accent'
            : 'bg-sunken border-fg/15'
        }`}
      >
        <span
          className={`w-4 h-4 rounded-full transition-transform duration-200 ease-numera ${
            checked
              ? 'bg-accent-on translate-x-[22px]'
              : 'bg-fg-3 translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  )
}

// ─── Card de cenário ───────────────────────────────────────────────────────────
function CenarioCard({ cenario, onChange, index }) {
  const [expandido, setExpandido] = useState(true)
  const [showFixos, setShowFixos] = useState(false)

  const upd = (field, value) => onChange({ ...cenario, [field]: value })
  const updNum = (field) => (value) => upd(field, value)
  // Para campos que chegam em % (ex: 1.5) e devem ser guardados em decimal (0.015)
  const updPct = (field) => (value) => upd(field, value / 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: 0.06 * index, ease: NUMERA_EASE }}
      className="glass-2 rounded-card overflow-hidden mb-3"
    >
      {/* Header do card */}
      <button
        type="button"
        onClick={() => setExpandido((e) => !e)}
        aria-expanded={expandido}
        className="w-full min-h-[56px] flex items-center gap-3 px-4 py-3 text-left cursor-pointer hover:bg-sunken/35 transition-[background-color] duration-150 ease-numera"
      >
        <div className="w-9 h-9 rounded-icon bg-sunken text-fg flex items-center justify-center shrink-0 border border-fg/10">
          <CenarioIcon tipo={cenario.tipo} subtipo={cenario.subtipo} />
        </div>
        <span className="text-sm font-medium text-fg flex-1 truncate">{cenario.nome}</span>
        <ChevronDown
          size={16}
          className={`text-fg-3 transition-transform duration-200 ease-numera ${
            expandido ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </button>

      {/* Corpo do card */}
      <AnimatePresence initial={false}>
        {expandido && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: NUMERA_EASE }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t border-fg/8">
              {/* Ônibus */}
              {cenario.tipo === 'onibus' && (
                <>
                  <InputRow
                    label="Valor da tarifa"
                    prefix="R$"
                    number={cenario.tarifa}
                    onChange={updNum('tarifa')}
                    hint="SLZ: R$ 4,00"
                  />
                  <InputRow
                    label="Viagens por mês"
                    suffix="viagens"
                    number={cenario.tripsPorMes}
                    onChange={updNum('tripsPorMes')}
                    hint="22 dias úteis × 2 (ida+volta) = 44"
                  />
                </>
              )}

              {/* Uber Carro / Uber Moto */}
              {(cenario.tipo === 'uberCarro' || cenario.tipo === 'uberMoto') && (
                <InputRow
                  label="Custo médio por km"
                  prefix="R$"
                  suffix="/km"
                  number={cenario.custoPorKm}
                  onChange={updNum('custoPorKm')}
                  hint={cenario.tipo === 'uberCarro' ? 'SLZ: ~R$ 2,20/km' : 'SLZ: ~R$ 1,30/km'}
                />
              )}

              {/* Veículo próprio */}
              {cenario.tipo === 'veiculo' && (
                <>
                  <InputRow
                    label="Valor do veículo"
                    prefix="R$"
                    number={cenario.valor}
                    onChange={updNum('valor')}
                    hint={
                      cenario.subtipo === 'carro'
                        ? 'ex: popular SLZ ~R$ 75.000'
                        : 'ex: CG 160 SLZ ~R$ 14.000'
                    }
                  />
                  <InputRow
                    label="Consumo"
                    suffix="km/l"
                    number={cenario.consumo}
                    onChange={updNum('consumo')}
                    hint={
                      cenario.subtipo === 'carro' ? 'carro popular: ~12 km/l' : 'moto popular: ~35 km/l'
                    }
                  />
                  <InputRow
                    label="Preço do combustível"
                    prefix="R$"
                    suffix="/litro"
                    number={cenario.combustivel}
                    onChange={updNum('combustivel')}
                    hint="gasolina SLZ: ~R$ 5,89"
                  />

                  {/* Custos fixos opcionais */}
                  <button
                    type="button"
                    onClick={() => setShowFixos((s) => !s)}
                    aria-expanded={showFixos}
                    className={`min-h-[44px] flex items-center gap-1.5 text-xs font-medium mt-2 cursor-pointer transition-colors duration-150 ease-numera ${
                      showFixos ? 'text-fg' : 'text-fg-3 hover:text-fg-2'
                    }`}
                  >
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-200 ease-numera ${
                        showFixos ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                    Custos fixos opcionais (IPVA, seguro…)
                  </button>

                  {showFixos && (
                    <div className="mt-1">
                      <InputRow
                        label="IPVA"
                        suffix="%/ano"
                        number={parseFloat((cenario.ipvaRate * 100).toFixed(3))}
                        onChange={updPct('ipvaRate')}
                        hint={cenario.subtipo === 'carro' ? 'MA: 2,5% carros' : 'MA: 1% motos'}
                      />
                      <InputRow
                        label="Licenciamento"
                        prefix="R$"
                        suffix="/ano"
                        number={cenario.licenciamento}
                        onChange={updNum('licenciamento')}
                        hint="MA: ~R$ 120 (carro) / R$ 80 (moto)"
                      />
                      <InputRow
                        label="Manutenção"
                        prefix="R$"
                        suffix="/mês"
                        number={cenario.manutencao}
                        onChange={updNum('manutencao')}
                      />
                      <InputRow
                        label="Seguro"
                        prefix="R$"
                        suffix="/ano"
                        number={cenario.seguro}
                        onChange={updNum('seguro')}
                      />
                      <InputRow
                        label="Depreciação"
                        suffix="%/ano"
                        number={parseFloat((cenario.depreciacaoRate * 100).toFixed(1))}
                        onChange={updPct('depreciacaoRate')}
                        hint="inclusa no custo mensal total"
                      />
                    </div>
                  )}

                  {/* Financiamento */}
                  <div className="mt-3 pt-3 border-t border-fg/10">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-sm text-fg-2 font-normal">Financiar veículo?</span>
                        {cenario.financiar && (
                          <p className="text-xs text-fg-3 mt-0.5 font-light">
                            Tabela Price (prestação fixa)
                          </p>
                        )}
                      </div>
                      <Toggle
                        checked={cenario.financiar}
                        onChange={(v) => upd('financiar', v)}
                        label={`Financiar ${cenario.nome}`}
                      />
                    </div>

                    {cenario.financiar && (
                      <div className="mt-2">
                        <InputRow
                          label="Entrada"
                          prefix="R$"
                          number={cenario.entrada}
                          onChange={updNum('entrada')}
                        />
                        <InputRow
                          label="Prazo"
                          suffix="meses"
                          number={cenario.prazo}
                          onChange={(v) => upd('prazo', Math.round(v))}
                        />
                        <InputRow
                          label="Taxa de juros"
                          suffix="%/mês"
                          number={cenario.jurosMensal}
                          onChange={updNum('jurosMensal')}
                          hint="média do mercado: 1,5% a 2,5%"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Step principal ───────────────────────────────────────────────────────────
export default function Step3Custos({ data, onNext, onBack }) {
  const [cenarios, setCenarios] = useState(data.cenarios ?? [])

  const updateCenario = (updated) => {
    setCenarios((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-start md:justify-center px-5 md:px-6 py-8 md:py-12">
      <div className="w-full max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <p className="label-ui text-fg-3 mb-2">Passo 3 de 4</p>
          <h2 className="text-2xl sm:text-3xl font-light text-fg mb-2 leading-tight tracking-[-0.02em] max-w-[26ch] text-balance">
            <span className="font-semibold">Parâmetros</span> de cálculo
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed max-w-[52ch] text-pretty">
            Ajuste os valores de cada tipo de transporte para refletir o seu gasto real por mês.
          </p>
        </motion.div>

        {/* Cards de cenários */}
        <div className={`mb-6 grid gap-4 items-start ${cenarios.length > 1 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
          {cenarios.map((cenario, index) => (
            <CenarioCard
              key={cenario.id}
              cenario={cenario}
              onChange={updateCenario}
              index={index}
            />
          ))}
        </div>

        {/* Navegação */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2, ease: NUMERA_EASE }}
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
            onClick={() => onNext({ cenarios })}
            className="min-h-[48px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover flex-1 inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            Comparar custo mensal
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  )
}
