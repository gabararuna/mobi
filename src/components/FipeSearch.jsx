import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Search, ChevronLeft, X, Check, Loader2, AlertCircle } from 'lucide-react'
import { NUMERA_EASE } from '../constants/motion'
import { formatBRL, getDepreciacaoRate, estimarConsumoFipe } from '../utils/calculations'

const FIPE_BASE = 'https://parallelum.com.br/fipe/api/v1'

async function fipeGet(path) {
  const r = await fetch(`${FIPE_BASE}${path}`)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function filterAndSortItems(items, query, labelField = 'nome') {
  const cleanQuery = normalizeText(query).trim()
  if (!cleanQuery) return items

  const tokens = cleanQuery.split(/[\s,]+/).filter(Boolean)
  if (tokens.length === 0) return items

  return items
    .map((item) => {
      const label = normalizeText(item[labelField])
      const positions = tokens.map((tok) => label.indexOf(tok))
      if (positions.some((idx) => idx === -1)) return null

      let tier = 2
      if (label.startsWith(cleanQuery)) tier = 0
      else if (label.includes(cleanQuery)) tier = 1

      const posSum = positions.reduce((a, b) => a + b, 0)
      return { item, tier, posSum, label }
    })
    .filter(Boolean)
    .sort((a, b) => a.tier - b.tier || a.posSum - b.posSum || a.label.localeCompare(b.label))
    .map((entry) => entry.item)
}

function parseFipeValor(str) {
  return parseFloat(
    (str || '0').replace('R$', '').trim().replace(/\./g, '').replace(',', '.')
  )
}

// ─── Lista de itens filtrada e rolável ───────────────────────────────────────
function ItemList({ items, onSelect, keyField = 'codigo', labelField = 'nome', max = 100 }) {
  const visible = items.slice(0, max)
  if (visible.length === 0) {
    return <p className="text-xs text-fg-3 text-center py-5">Nenhum resultado</p>
  }
  return (
    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
      {visible.map((item) => (
        <button
          key={item[keyField]}
          type="button"
          onClick={() => onSelect(item)}
          className="w-full min-h-[44px] text-left px-4 py-2.5 rounded-field text-sm text-fg-2 bg-raised/60 hover:bg-sunken hover:text-fg cursor-pointer transition-[background-color,color] duration-150 ease-numera"
        >
          {item[labelField]}
        </button>
      ))}
    </div>
  )
}

// ─── Input de busca ───────────────────────────────────────────────────────────
function SearchInput({ inputRef, value, onChange, placeholder }) {
  return (
    <div className="relative mb-3">
      <Search
        size={15}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-fg-3"
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-field text-base text-fg bg-sunken border border-fg/12 focus:border-fg/35 outline-none transition-[border-color,background-color] duration-200 ease-numera"
        autoFocus
      />
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────
/**
 * @param {{ subtipo: 'carro'|'moto', onConfirm: Function, onManual: Function, onCancel: Function }} props
 * onConfirm(vehicleData) — chamado com os dados FIPE + defaults São Luís
 * onManual()             — usuário escolhe adicionar sem FIPE
 * onCancel()             — fecha o painel
 */
export default function FipeSearch({ subtipo, onConfirm, onManual, onCancel }) {
  const tipo = subtipo === 'carro' ? 'carros' : 'motos'

  const [phase, setPhase] = useState('brand')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [brands, setBrands] = useState([])
  const [brandQ, setBrandQ] = useState('')
  const [brand, setBrand] = useState(null)

  const [models, setModels] = useState([])
  const [modelQ, setModelQ] = useState('')
  const [model, setModel] = useState(null)

  const [anos, setAnos] = useState([])
  const [anoQ, setAnoQ] = useState('')
  const [fipe, setFipe] = useState(null)

  const inputRef = useRef(null)

  // Carrega marcas ao montar
  useEffect(() => {
    setLoading(true)
    fipeGet(`/${tipo}/marcas`)
      .then((d) => {
        setBrands(d)
        setLoading(false)
      })
      .catch(() => {
        setError('Sem conexão com a API FIPE. Use o modo manual.')
        setLoading(false)
      })
  }, [tipo])

  // Foca no input ao mudar de fase
  useEffect(() => {
    inputRef.current?.focus()
  }, [phase])

  const filteredBrands = filterAndSortItems(brands, brandQ)
  const filteredModels = filterAndSortItems(models, modelQ)
  const filteredAnos = filterAndSortItems(anos, anoQ)

  async function selectBrand(b) {
    setBrand(b)
    setLoading(true)
    setError(null)
    try {
      const d = await fipeGet(`/${tipo}/marcas/${b.codigo}/modelos`)
      setModels(d.modelos)
      setPhase('model')
    } catch {
      setError('Erro ao carregar modelos.')
    } finally {
      setLoading(false)
    }
  }

  async function selectModel(m) {
    setModel(m)
    setLoading(true)
    setError(null)
    try {
      const d = await fipeGet(`/${tipo}/marcas/${brand.codigo}/modelos/${m.codigo}/anos`)
      // Normaliza o código FIPE "32000" que representa veículo "0 km" (Zero KM)
      const anosNorm = d.map((a) => ({
        ...a,
        nome: a.nome.replace(/^32000\b/, 'Veículo Novo'),
      }))
      setAnos(anosNorm)
      setPhase('year')
    } catch {
      setError('Erro ao carregar anos.')
    } finally {
      setLoading(false)
    }
  }

  async function selectAno(a) {
    setLoading(true)
    setError(null)
    try {
      const d = await fipeGet(
        `/${tipo}/marcas/${brand.codigo}/modelos/${model.codigo}/anos/${a.codigo}`
      )
      setFipe(d)
      setPhase('confirm')
    } catch {
      setError('Erro ao carregar preço FIPE.')
    } finally {
      setLoading(false)
    }
  }

  function goBack() {
    setError(null)
    if (phase === 'model') {
      setPhase('brand')
      setModel(null)
      setModelQ('')
    }
    if (phase === 'year') {
      setPhase('model')
      setAnos([])
      setAnoQ('')
    }
    if (phase === 'confirm') {
      setPhase('year')
      setFipe(null)
    }
  }

  function calcIpvaRate(subtipoArg, modeloNome, anoModelo) {
    // MA: motos até 170cc → isentas
    if (subtipoArg === 'moto') {
      const n = (modeloNome || '').toUpperCase()
      if (/\b(50|75|100|110|115|125|150|155|160|165|170)\b/.test(n)) return 0
      return 0.01
    }
    // MA: carros com mais de 15 anos → isentos
    const idade = new Date().getFullYear() - anoModelo
    if (idade > 15) return 0
    return 0.025
  }

  function confirm() {
    const valor = parseFipeValor(fipe.Valor)
    const anoModelo = fipe.AnoModelo
    const depreciacaoRate = getDepreciacaoRate(anoModelo)
    const isCarro = subtipo === 'carro'
    const consumoEstimado = estimarConsumoFipe(fipe.Modelo, subtipo)
    const ipvaRate = calcIpvaRate(subtipo, fipe.Modelo, anoModelo)

    onConfirm({
      nome: `${fipe.Marca} ${fipe.Modelo}`.slice(0, 45),
      anoModelo,
      codigoFipe: fipe.CodigoFipe,
      fipeValor: fipe.Valor,
      valor,
      depreciacaoRate,
      // defaults ajustáveis no Step3 (referências São Luís - MA)
      consumo: consumoEstimado,
      combustivel: 5.89,
      ipvaRate,
      licenciamento: isCarro ? 120 : 80,
      manutencao: isCarro ? 300 : 120,
      seguro: isCarro ? 2_200 : 700,
      financiar: false,
      entrada: 0,
      prazo: 60,
      jurosMensal: 1.99,
    })
  }

  const phaseTitle = {
    brand: 'Selecione a marca',
    model: brand?.nome ?? '',
    year: (model?.nome ?? '').slice(0, 32),
    confirm: 'Confirmar veículo',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: NUMERA_EASE }}
      className="glass-2 rounded-card p-4 mb-3"
    >
      {/* Cabeçalho */}
      <div className="flex items-center gap-2 mb-3">
        {phase !== 'brand' && (
          <button
            type="button"
            onClick={goBack}
            aria-label="Voltar fase FIPE"
            className="w-11 h-11 -ml-2 rounded-icon flex items-center justify-center shrink-0 text-fg-2 hover:text-fg hover:bg-sunken cursor-pointer transition-[background-color,color] duration-150 ease-numera"
          >
            <ChevronLeft size={17} />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <p className="label-ui text-fg-3">
            FIPE · {subtipo === 'carro' ? 'Automóveis' : 'Motocicletas'}
          </p>
          <p className="text-sm font-medium text-fg truncate mt-0.5">{phaseTitle[phase]}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Fechar busca FIPE"
          className="w-11 h-11 -mr-2 rounded-icon flex items-center justify-center shrink-0 text-fg-3 hover:text-fg hover:bg-sunken cursor-pointer transition-[background-color,color] duration-150 ease-numera"
        >
          <X size={16} />
        </button>
      </div>

      {/* Erro */}
      {error && (
        <div className="flex items-center gap-2.5 p-3 rounded-field mb-3 bg-negative/10 border border-negative/25">
          <AlertCircle size={15} className="text-negative-fg shrink-0" />
          <span className="text-xs text-negative-fg">{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 size={20} className="animate-spin text-fg-2" />
        </div>
      )}

      {/* Fase: Marca */}
      {!loading && phase === 'brand' && (
        <>
          <SearchInput
            inputRef={inputRef}
            value={brandQ}
            onChange={setBrandQ}
            placeholder="Buscar marca..."
          />
          <ItemList items={filteredBrands} onSelect={selectBrand} />
        </>
      )}

      {/* Fase: Modelo */}
      {!loading && phase === 'model' && (
        <>
          <SearchInput
            inputRef={inputRef}
            value={modelQ}
            onChange={setModelQ}
            placeholder="Buscar modelo..."
          />
          <ItemList items={filteredModels} onSelect={selectModel} />
        </>
      )}

      {/* Fase: Ano */}
      {!loading && phase === 'year' && (
        <>
          {anos.length > 8 && (
            <SearchInput
              inputRef={inputRef}
              value={anoQ}
              onChange={setAnoQ}
              placeholder="Filtrar ano ou combustível..."
            />
          )}
          <ItemList items={filteredAnos} onSelect={selectAno} />
        </>
      )}

      {/* Fase: Confirmar */}
      {!loading &&
        phase === 'confirm' &&
        fipe &&
        (() => {
          const valor = parseFipeValor(fipe.Valor)
          const ipvaRate = calcIpvaRate(subtipo, fipe.Modelo, fipe.AnoModelo)
          const depreciacaoRate = getDepreciacaoRate(fipe.AnoModelo)
          const ipvaMensal = (valor * ipvaRate) / 12
          const depMensal = (valor * depreciacaoRate) / 12
          const idadeVei = new Date().getFullYear() - fipe.AnoModelo
          const consumoEst = estimarConsumoFipe(fipe.Modelo, subtipo)
          const ipvaIsento = ipvaRate === 0

          return (
            <>
              <div className="p-4 rounded-field mb-4 glass-1">
                {/* Nome e metadados */}
                <p className="text-sm font-medium text-fg leading-snug mb-0.5">
                  {fipe.Marca} {fipe.Modelo}
                </p>
                <p className="text-xs text-fg-3 mb-3 num">
                  {fipe.AnoModelo} · {fipe.Combustivel} · Cód. {fipe.CodigoFipe}
                </p>

                {/* Valor FIPE */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-fg-2">Valor FIPE</span>
                  <span className="text-lg font-semibold text-fg num">{fipe.Valor}</span>
                </div>

                {/* Auto-calculados */}
                <div className="border-t border-fg/10 pt-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-fg-3">
                      IPVA ({ipvaIsento ? 'isento' : `${(ipvaRate * 100).toFixed(1)}%/ano`} · MA)
                    </span>
                    <span
                      className={`text-xs font-medium num ${
                        ipvaIsento ? 'text-positive-fg' : 'text-fg-2'
                      }`}
                    >
                      {ipvaIsento ? 'R$ 0' : `${formatBRL(ipvaMensal)}/mês`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-fg-3 num">
                      Depreciação ({(depreciacaoRate * 100).toFixed(0)}%/ano ·{' '}
                      {idadeVei <= 0 ? '0 km' : `${idadeVei} ano${idadeVei > 1 ? 's' : ''}`})
                    </span>
                    <span className="text-xs font-medium text-fg-2 num">
                      {formatBRL(depMensal)}/mês
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-fg-3">Consumo estimado (INMETRO)</span>
                    <span className="text-xs font-medium text-fg-2 num">
                      {consumoEst >= 999 ? 'Elétrico' : `${consumoEst} km/l`}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-fg-3 mt-3 font-light">
                  Todos os valores são ajustáveis no próximo passo.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={onManual}
                  className="flex-1 min-h-[44px] px-4 rounded-full text-xs font-medium border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken cursor-pointer transition-[background-color,color] duration-150 ease-numera"
                >
                  Ajustar manualmente
                </button>
                <button
                  type="button"
                  onClick={confirm}
                  className="flex-1 min-h-[44px] px-4 rounded-full text-xs font-medium bg-accent text-accent-on hover:bg-accent-hover inline-flex items-center justify-center gap-1.5 cursor-pointer transition-[background-color,transform] duration-150 ease-numera active:scale-[0.98]"
                >
                  <Check size={14} />
                  Confirmar
                </button>
              </div>
            </>
          )
        })()}

      {/* Link manual */}
      {!loading && phase !== 'confirm' && (
        <div className="mt-3 pt-2.5 border-t border-fg/8">
          <button
            type="button"
            onClick={onManual}
            className="min-h-[44px] text-xs text-fg-3 hover:text-fg cursor-pointer transition-colors duration-150 ease-numera"
          >
            Adicionar {subtipo} manualmente sem busca FIPE →
          </button>
        </div>
      )}
    </motion.div>
  )
}
