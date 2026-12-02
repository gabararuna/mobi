import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Award, Bus, Car, Bike, Zap, TrendingDown } from 'lucide-react'
import { NUMERA_EASE } from '../../constants/motion'
import {
  calcularCustoCenario,
  formatBRL,
  formatNumber,
} from '../../utils/calculations'

// ─── Ícone por tipo ───────────────────────────────────────────────────────────
function ModalIcon({ tipo, subtipo, size = 16 }) {
  if (tipo === 'onibus') return <Bus size={size} />
  if (tipo === 'uberCarro') return <Zap size={size} />
  if (tipo === 'uberMoto') return <Zap size={size} />
  if (tipo === 'veiculo') {
    return subtipo === 'carro' ? <Car size={size} /> : <Bike size={size} />
  }
  return null
}

// ─── Gráfico de barras horizontais ───────────────────────────────────────────
function BarChart({ resultados }) {
  const max = Math.max(...resultados.map((r) => r.resultado.total), 1)

  return (
    <div className="space-y-3.5">
      {resultados.map((item, i) => {
        const pct = (item.resultado.total / max) * 100
        const isWinner = i === 0
        return (
          <div key={item.cenario.id} className="flex items-center gap-3">
            <span
              className={`text-xs w-28 sm:w-36 shrink-0 text-right truncate ${
                isWinner ? 'text-fg font-medium' : 'text-fg-3 font-normal'
              }`}
            >
              {item.cenario.nome}
            </span>

            <div className="flex-1 h-5 rounded-full overflow-hidden bg-sunken border border-fg/8 p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.65, delay: 0.1 + i * 0.06, ease: NUMERA_EASE }}
                className={`h-full rounded-full ${isWinner ? 'bg-positive' : 'bg-fg/25'}`}
              />
            </div>

            <span
              className={`text-xs w-20 shrink-0 num text-right ${
                isWinner ? 'text-positive-fg font-semibold' : 'text-fg-2 font-medium'
              }`}
            >
              {formatBRL(item.resultado.total)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Breakdown de custos ──────────────────────────────────────────────────────
function BreakdownList({ breakdown }) {
  const items = Object.entries(breakdown)
    .filter(([, v]) => v.valor > 0)
    .sort((a, b) => b[1].valor - a[1].valor)

  if (items.length === 0) return null

  return (
    <div className="space-y-1.5">
      {items.map(([key, { label, valor }]) => (
        <div key={key} className="flex items-center justify-between gap-2">
          <span className="text-xs text-fg-3 font-light">{label}</span>
          <span className="text-xs text-fg-2 font-normal num">{formatBRL(valor)}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Card de resultado detalhado ──────────────────────────────────────────────
function ResultCard({ item, rank, delay }) {
  const { cenario, resultado } = item
  const isWinner = rank === 1

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: NUMERA_EASE }}
      className={`rounded-card p-5 h-full flex flex-col justify-between ${
        isWinner ? 'glass-2 border-positive/30' : 'glass-1'
      }`}
    >
      {/* Topo: ícone + nome + badge + total */}
      <div className="flex items-start gap-3 mb-3.5">
        <div
          className={`w-9 h-9 rounded-icon flex items-center justify-center shrink-0 mt-0.5 ${
            isWinner
              ? 'bg-positive/15 text-positive-fg border border-positive/25'
              : 'bg-sunken text-fg-2 border border-fg/10'
          }`}
        >
          <ModalIcon tipo={cenario.tipo} subtipo={cenario.subtipo} size={16} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-medium text-fg truncate">{cenario.nome}</span>
            {isWinner && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-positive/15 text-positive-fg border border-positive/25 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-positive" aria-hidden="true" />
                Melhor escolha
              </span>
            )}
          </div>
          <p
            className={`text-2xl font-light num tracking-[-0.02em] ${
              isWinner ? 'text-positive-fg' : 'text-fg'
            }`}
          >
            {formatBRL(resultado.total)}
            <span className="text-xs font-normal text-fg-3 ml-1">/mês</span>
          </p>
        </div>

        <span className="text-xs text-fg-3 font-medium num shrink-0 mt-1">#{rank}</span>
      </div>

      {/* Faixa fixo / variável / depreciação */}
      {(resultado.fixo > 0 || resultado.variavel > 0) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3.5">
          {resultado.fixo > 0 && (
            <div className="p-2.5 rounded-tag bg-sunken/70 border border-fg/8">
              <p className="label-ui text-fg-3 mb-1">Custo Fixo</p>
              <p className="text-xs text-fg-2 font-medium num">{formatBRL(resultado.fixo)}</p>
            </div>
          )}
          {resultado.variavel > 0 && (
            <div className="p-2.5 rounded-tag bg-sunken/70 border border-fg/8">
              <p className="label-ui text-fg-3 mb-1">Variável</p>
              <p className="text-xs text-fg-2 font-medium num">{formatBRL(resultado.variavel)}</p>
            </div>
          )}
          {resultado.depreciacao > 0 && (
            <div className="p-2.5 rounded-tag bg-sunken/70 border border-fg/8">
              <p className="label-ui text-fg-3 mb-1">Depreciação</p>
              <p className="text-xs text-fg-2 font-medium num">
                {formatBRL(resultado.depreciacao)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Breakdown */}
      <div className="border-t border-fg/8 pt-3">
        <BreakdownList breakdown={resultado.breakdown} />
      </div>
    </motion.div>
  )
}

// ─── Análise de break-even ────────────────────────────────────────────────────
function BreakevenCard({ resultados }) {
  const veiculos = resultados.filter((r) => r.cenario.tipo === 'veiculo')
  const apps = resultados.filter(
    (r) => r.cenario.tipo === 'uberCarro' || r.cenario.tipo === 'uberMoto'
  )

  if (veiculos.length === 0 || apps.length === 0) return null

  const melhorVeiculo = veiculos.reduce((a, b) =>
    a.resultado.total < b.resultado.total ? a : b
  )
  const melhorApp = apps.reduce((a, b) => (a.resultado.total < b.resultado.total ? a : b))

  const entrada = melhorVeiculo.cenario.financiar
    ? (melhorVeiculo.cenario.entrada ?? 0)
    : (melhorVeiculo.cenario.valor ?? 0)

  const diffMensal = melhorApp.resultado.total - melhorVeiculo.resultado.total

  if (diffMensal <= 0) return null

  const meses = Math.ceil(entrada / diffMensal)
  const anos = (meses / 12).toFixed(1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.22, ease: NUMERA_EASE }}
      className="glass-1 rounded-card p-4 mb-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <TrendingDown size={14} className="text-info-fg" />
        <span className="label-ui text-fg-3">Ponto de equilíbrio</span>
      </div>
      <p className="text-sm text-fg-2 font-light leading-relaxed">
        Levando em conta o custo de entrada,{' '}
        <span className="text-fg font-medium">{melhorVeiculo.cenario.nome}</span> se torna mais
        econômico que <span className="text-fg font-medium">{melhorApp.cenario.nome}</span> após{' '}
        <span className="text-info-fg font-medium num">
          {meses} meses ({anos} anos)
        </span>
        .
      </p>
    </motion.div>
  )
}

// ─── Step principal ───────────────────────────────────────────────────────────
export default function Step4Resultado({ data, onBack, onReset }) {
  const { kmMensal, cenarios } = data

  const resultados = useMemo(() => {
    return cenarios
      .map((cenario) => ({
        cenario,
        resultado: calcularCustoCenario(cenario, kmMensal),
      }))
      .sort((a, b) => a.resultado.total - b.resultado.total)
  }, [cenarios, kmMensal])

  const winner = resultados[0]

  return (
    <div className="flex-1 px-4 sm:px-6 py-8 md:py-12">
      <div className="w-full max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: NUMERA_EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7"
        >
          <div>
            <p className="label-ui text-fg-3 mb-2">Resultado</p>
            <h2 className="text-2xl sm:text-3xl font-light text-fg mb-1.5 leading-tight tracking-[-0.02em]">
              Comparativo <span className="font-semibold">Mensal</span>
            </h2>
            <p className="text-xs text-fg-3 font-normal num">
              Base: {formatNumber(kmMensal, 0)} km/mês
            </p>
          </div>

          <div className="flex gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-4 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center justify-center gap-2 text-xs font-medium cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.98]"
            >
              <ArrowLeft size={14} />
              Voltar
            </button>
            <button
              type="button"
              onClick={onReset}
              className="min-h-[44px] px-4 rounded-full bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-2 text-xs font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
            >
              <RotateCcw size={14} />
              Nova simulação
            </button>
          </div>
        </motion.div>

        {/* Top desktop dashboard grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            {/* Destaque KPI: melhor escolha */}
            {winner && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: NUMERA_EASE }}
                className="glass-2 rounded-card border-positive/30 p-5"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-icon bg-positive/15 text-positive-fg border border-positive/25 flex items-center justify-center shrink-0">
                    <Award size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="label-ui text-positive-fg">Melhor Escolha</span>
                    <p className="text-xl font-semibold text-fg mt-0.5 truncate">
                      {winner.cenario.nome}
                    </p>
                    <p className="text-3xl font-light text-positive-fg mt-1 num tracking-[-0.02em]">
                      {formatBRL(winner.resultado.total)}
                      <span className="text-sm text-fg-3 font-normal ml-1">/mês</span>
                    </p>
                  </div>
                </div>

                {resultados.length > 1 && (
                  <div className="mt-4 pt-3 border-t border-fg/10 flex items-center gap-2">
                    <TrendingDown size={14} className="text-positive-fg shrink-0" />
                    <p className="text-xs text-fg-2 font-light">
                      <span className="text-positive-fg font-medium num">
                        {formatBRL(resultados[1].resultado.total - winner.resultado.total)}
                      </span>{' '}
                      mais barato que {resultados[1].cenario.nome} (
                      <span className="text-positive-fg font-medium num">
                        {formatBRL((resultados[1].resultado.total - winner.resultado.total) * 12)}/ano
                      </span>
                      )
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Break-even */}
            <BreakevenCard resultados={resultados} />
          </div>

          {/* Gráfico de barras */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: NUMERA_EASE }}
            className="lg:col-span-7 glass-2 rounded-card p-5"
          >
            <p className="label-ui text-fg-3 mb-4">Custo mensal comparado</p>
            <BarChart resultados={resultados} />
          </motion.div>
        </div>

        {/* Cards detalhados por cenário */}
        <div className="mb-6">
          <p className="label-ui text-fg-3 mb-3">Detalhamento por opção</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resultados.map((item, i) => (
              <ResultCard
                key={item.cenario.id}
                item={item}
                rank={i + 1}
                delay={0.2 + i * 0.06}
              />
            ))}
          </div>
        </div>

        {/* Ações mobile */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.36, ease: NUMERA_EASE }}
          className="flex sm:hidden gap-3 mt-6"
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
            onClick={onReset}
            className="min-h-[48px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover flex-1 inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            <RotateCcw size={15} />
            Nova simulação
          </button>
        </motion.div>
      </div>
    </div>
  )
}
