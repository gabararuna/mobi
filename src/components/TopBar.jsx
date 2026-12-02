import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme/useTheme'
import { NumeraMark } from './BrandMarks'
import StepIndicator from './StepIndicator'

export default function TopBar({ step, totalSteps, stepLabel, onHome }) {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'
  const themeLabel = isLight ? 'Mudar para tema Ônix' : 'Mudar para tema Algodão Cru'

  return (
    <header className="sticky top-0 z-50 glass-bar">
      <div className="max-w-4xl mx-auto h-16 px-5 md:px-8 flex items-center justify-between gap-3">
        {/* Left: Origem (0,0) Mark + Mobi wordmark + subtle Numera endorsement */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onHome}
            aria-label="Mobi — Início"
            className="group inline-flex items-center gap-2.5 min-h-[44px] rounded-full text-fg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-fg/40 shrink-0"
          >
            <NumeraMark
              size={22}
              className="text-fg transition-transform duration-200 ease-numera group-hover:scale-[1.04]"
            />
            <span className="wordmark text-[17px] text-fg">Mobi</span>
          </button>

          <span className="hidden sm:inline-block h-3.5 w-px bg-fg/12 shrink-0" aria-hidden="true" />

          <a
            href="https://gruponumera.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center min-h-[44px] text-[11px] font-medium text-fg-3 hover:text-fg transition-colors duration-200 ease-numera truncate"
          >
            Um app Numera
          </a>
        </div>

        {/* Center: Step Indicator on desktop */}
        {step > 0 && (
          <div className="hidden md:flex items-center gap-3">
            <StepIndicator currentStep={step} totalSteps={totalSteps} />
            <span className="label-ui text-fg-3">{stepLabel}</span>
          </div>
        )}

        {/* Right: Dual-theme toggle (Onix / Algodao) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="min-h-[44px] px-3.5 rounded-full border border-fg/12 bg-raised text-fg-2 hover:text-fg hover:bg-sunken inline-flex items-center gap-2 text-xs font-medium cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-numera active:scale-[0.97] shrink-0"
        >
          {isLight ? <Moon size={14} /> : <Sun size={14} />}
          <span>{isLight ? 'Ônix' : 'Algodão'}</span>
        </button>
      </div>

      {/* Mobile step strip */}
      {step > 0 && (
        <div className="md:hidden border-t border-fg/8 px-5 py-2.5 flex items-center justify-between gap-3">
          <StepIndicator currentStep={step} totalSteps={totalSteps} />
          <span className="label-ui text-fg-3">{stepLabel}</span>
        </div>
      )}
    </header>
  )
}
