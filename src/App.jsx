import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { NUMERA_EASE } from './constants/motion'
import TopBar from './components/TopBar'
import Welcome from './components/steps/Welcome'
import Step1Habitos from './components/steps/Step1Habitos'
import Step2Modais from './components/steps/Step2Modais'
import Step3Custos from './components/steps/Step3Custos'
import Step4Resultado from './components/steps/Step4Resultado'

const TOTAL_STEPS = 4
const STEP_LABELS = ['Hábitos', 'Modais', 'Parâmetros', 'Resultado']

const pageVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 28 : -28,
    scale: 0.992,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction < 0 ? 28 : -28,
    scale: 0.992,
  }),
}

const pageTransition = {
  duration: 0.36,
  ease: NUMERA_EASE,
}

export default function App() {
  const [step, setStep] = useState(0) // 0 = welcome, 1-4 = steps
  const [direction, setDirection] = useState(1)

  const [data, setData] = useState({
    kmMensal: 650,
    cenarios: [],
  })

  const goTo = (nextStep) => {
    setDirection(nextStep > step ? 1 : -1)
    setStep(nextStep)
  }

  const next = (updates = {}) => {
    setData((prev) => ({ ...prev, ...updates }))
    goTo(step + 1)
  }

  const back = () => goTo(step - 1)

  const reset = () => {
    setData({ kmMensal: 650, cenarios: [] })
    goTo(0)
  }

  const steps = [
    <Welcome key="welcome" onStart={() => goTo(1)} />,
    <Step1Habitos key="step1" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step2Modais key="step2" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step3Custos key="step3" data={data} onNext={(u) => next(u)} onBack={back} />,
    <Step4Resultado key="step4" data={data} onBack={back} onReset={reset} />,
  ]

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-fg overflow-x-hidden">
      <TopBar
        step={step}
        totalSteps={TOTAL_STEPS}
        stepLabel={step > 0 ? STEP_LABELS[step - 1] : ''}
        onHome={() => {
          if (step !== 0) goTo(0)
        }}
      />

      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={pageTransition}
            className="w-full flex-1 flex flex-col"
          >
            {steps[step]}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-fg/10 py-5 px-4 sm:px-6 bg-canvas">
        <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-fg-3">
          <span>Mobi · Por Numera</span>
          <a
            href="https://gruponumera.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-fg-3 hover:text-fg transition-colors duration-200 ease-numera"
          >
            gruponumera.com
          </a>
        </div>
      </footer>
    </div>
  )
}
