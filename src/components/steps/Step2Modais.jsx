import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft, Bus, Car, Bike, Plus, X, Zap } from 'lucide-react'
import { NUMERA_EASE } from '../../constants/motion'
import FipeSearch from '../FipeSearch'

// Referências: São Luís - MA
const FIXED_MODAIS = [
  {
    id: 'onibus',
    tipo: 'onibus',
    nome: 'Ônibus',
    descricao: 'Transporte Público',
    Icon: Bus,
    defaults: { tarifa: 4.0, tripsPorMes: 44 },
  },
  {
    id: 'uberCarro',
    tipo: 'uberCarro',
    nome: 'Aplicativo Carro',
    descricao: 'Corridas Privadas',
    Icon: Zap,
    defaults: { custoPorKm: 2.2 },
  },
  {
    id: 'uberMoto',
    tipo: 'uberMoto',
    nome: 'Aplicativo Moto',
    descricao: 'Corridas em Duas Rodas',
    Icon: Zap,
    defaults: { custoPorKm: 1.3 },
  },
]

let _uid = 1
function uid() {
  return `v_${_uid++}_${Date.now()}`
}

// Defaults manuais para São Luís - MA (sem busca FIPE)
function veiculoDefault(subtipo) {
  const isCarro = subtipo === 'carro'
  return {
    id: uid(),
    tipo: 'veiculo',
    subtipo,
    nome: isCarro ? 'Meu Carro' : 'Minha Moto',
    valor: isCarro ? 75_000 : 14_000,
    consumo: isCarro ? 12 : 35,
    combustivel: 5.89,
    ipvaRate: isCarro ? 0.025 : 0.01,
    licenciamento: isCarro ? 120 : 80,
    manutencao: isCarro ? 300 : 120,
    seguro: isCarro ? 2_200 : 700,
    depreciacaoRate: isCarro ? 0.12 : 0.1,
    financiar: false,
    entrada: 0,
    prazo: 60,
    jurosMensal: 1.99,
  }
}

export default function Step2Modais({ data, onNext, onBack }) {
  const [cenarios, setCenarios] = useState(() => data.cenarios ?? [])

  // null = fechado; 'carro' | 'moto' = buscando FIPE para esse subtipo
  const [fipeOpen, setFipeOpen] = useState(null)

  // ── Modais fixos (toggle) ──────────────────────────────────────────────────
  const isSelected = (id) => cenarios.some((c) => c.id === id)

  const toggleFixed = (modal) => {
    if (isSelected(modal.id)) {
      setCenarios((prev) => prev.filter((c) => c.id !== modal.id))
    } else {
      setCenarios((prev) => [
        ...prev,
        { id: modal.id, tipo: modal.tipo, nome: modal.nome, ...modal.defaults },
      ])
    }
  }

  // ── Veículos próprios (FIPE) ───────────────────────────────────────────────
  const handleFipeConfirm = (vehicleData) => {
    setCenarios((prev) => [
      ...prev,
      { id: uid(), tipo: 'veiculo', subtipo: fipeOpen, ...vehicleData },
    ])
    setFipeOpen(null)
  }

  const handleFipeManual = () => {
    setCenarios((prev) => [...prev, veiculoDefault(fipeOpen)])
    setFipeOpen(null)
  }

  const removeVeiculo = (id) => setCenarios((prev) => prev.filter((c) => c.id !== id))

  const renameVeiculo = (id, nome) =>
    setCenarios((prev) => prev.map((c) => (c.id === id ? { ...c, nome } : c)))

  const veiculos = cenarios.filter((c) => c.tipo === 'veiculo')
  const isValid = cenarios.length >= 2

  return (
    <div className="flex-1 flex flex-col items-center justify-start md:justify-center px-5 md:px-6 py-8 md:py-12">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: NUMERA_EASE }}
          className="mb-8"
        >
          <p className="label-ui text-fg-3 mb-2">Passo 2 de 4</p>
          <h2 className="text-2xl sm:text-3xl font-light text-fg mb-2.5 leading-tight tracking-[-0.02em] max-w-[26ch] text-balance">
            Selecione os <span className="font-semibold">cenários</span>
          </h2>
          <p className="text-sm font-light text-fg-2 leading-relaxed max-w-[52ch] text-pretty">
            Escolha pelo menos 2 opções para compararmos. Para carro ou moto, os valores de referência vêm da tabela FIPE.
          </p>
        </motion.div>

        {/* Modais fixos */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <p className="label-ui text-fg-3 mb-3">Transporte Público &amp; Apps</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {FIXED_MODAIS.map(({ id, nome, descricao, Icon, ...rest }) => {
              const selected = isSelected(id)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleFixed({ id, nome, descricao, Icon, ...rest })}
                  aria-pressed={selected}
                  className={`p-3.5 rounded-card text-left flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2.5 cursor-pointer transition-[background-color,border-color,transform] duration-200 ease-numera active:scale-[0.98] ${
                    selected
                      ? 'glass-2 border-fg/35'
                      : 'glass-1 hover:bg-raised border-fg/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-9 h-9 rounded-icon flex items-center justify-center shrink-0 transition-[background-color,color] duration-200 ease-numera ${
                        selected ? 'bg-accent text-accent-on' : 'bg-sunken text-fg-2'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    {selected && (
                      <span
                        className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-positive"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm sm:text-xs font-medium ${
                        selected ? 'text-fg' : 'text-fg-2'
                      }`}
                    >
                      {nome}
                    </p>
                    <p className="text-xs text-fg-3 font-light mt-0.5">{descricao}</p>
                  </div>

                  {selected && (
                    <span
                      className="sm:hidden w-2 h-2 rounded-full bg-positive shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Veículos próprios */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: NUMERA_EASE }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-3 gap-2">
            <p className="label-ui text-fg-3">Veículo Próprio</p>
            {!fipeOpen && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFipeOpen('carro')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-medium bg-raised border border-fg/12 text-fg-2 hover:text-fg hover:bg-sunken cursor-pointer transition-[background-color,border-color,color] duration-200 ease-numera"
                >
                  <Plus size={12} />
                  <Car size={13} />
                  Carro
                </button>
                <button
                  type="button"
                  onClick={() => setFipeOpen('moto')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-medium bg-raised border border-fg/12 text-fg-2 hover:text-fg hover:bg-sunken cursor-pointer transition-[background-color,border-color,color] duration-200 ease-numera"
                >
                  <Plus size={12} />
                  <Bike size={13} />
                  Moto
                </button>
              </div>
            )}
          </div>

          {/* FIPE Search */}
          <AnimatePresence>
            {fipeOpen && (
              <FipeSearch
                key={fipeOpen}
                subtipo={fipeOpen}
                onConfirm={handleFipeConfirm}
                onManual={handleFipeManual}
                onCancel={() => setFipeOpen(null)}
              />
            )}
          </AnimatePresence>

          {/* Added vehicles */}
          <AnimatePresence>
            {veiculos.map((v) => (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.97 }}
                transition={{ duration: 0.24, ease: NUMERA_EASE }}
                className="flex items-center gap-3 p-3 rounded-field glass-2 border-fg/15 mb-2"
              >
                <div className="w-9 h-9 rounded-icon bg-sunken text-fg flex items-center justify-center shrink-0">
                  {v.subtipo === 'carro' ? <Car size={16} /> : <Bike size={16} />}
                </div>

                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={v.nome}
                    onChange={(e) => renameVeiculo(v.id, e.target.value)}
                    className="w-full min-h-[44px] bg-transparent text-base font-medium text-fg outline-none"
                    placeholder="Nome do veículo"
                    aria-label="Nome do veículo"
                  />
                  {v.codigoFipe ? (
                    <p className="text-xs text-fg-3 font-light num -mt-1.5 pb-1">
                      FIPE {v.codigoFipe} · {v.fipeValor} · {v.anoModelo}
                    </p>
                  ) : (
                    <p className="text-xs text-fg-3 font-light -mt-1.5 pb-1">
                      Manual · ajuste os valores no próximo passo
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeVeiculo(v.id)}
                  aria-label={`Remover ${v.nome}`}
                  className="w-11 h-11 rounded-icon flex items-center justify-center shrink-0 text-fg-3 hover:text-negative-fg hover:bg-sunken cursor-pointer transition-[background-color,color] duration-150 ease-numera"
                >
                  <X size={15} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Empty state */}
          {veiculos.length === 0 && !fipeOpen && (
            <div className="p-4 rounded-field border border-dashed border-fg/15 bg-raised/40 text-center">
              <p className="text-xs text-fg-3 font-light">
                Clique em + Carro ou + Moto para buscar na tabela FIPE
              </p>
            </div>
          )}
        </motion.div>

        {/* Minimum hint */}
        <AnimatePresence>
          {!isValid && cenarios.length > 0 && !fipeOpen && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs text-fg-3 text-center mb-5"
            >
              Selecione pelo menos 2 opções para comparar
            </motion.p>
          )}
        </AnimatePresence>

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
            onClick={() => isValid && !fipeOpen && onNext({ cenarios })}
            disabled={!isValid || !!fipeOpen}
            className="min-h-[48px] px-6 rounded-full bg-accent text-accent-on hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed flex-1 inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-[background-color,opacity,transform] duration-200 ease-numera active:scale-[0.98]"
          >
            Ajustar custos reais
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  )
}
