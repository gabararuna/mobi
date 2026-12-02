export default function StepIndicator({ currentStep, totalSteps }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Passo ${currentStep} de ${totalSteps}`}>
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNum = i + 1
        const isDone = currentStep > stepNum
        const isActive = currentStep === stepNum

        return (
          <div key={stepNum} className="flex items-center gap-2">
            <div
              className={`h-1.5 rounded-full shrink-0 transition-[width,background-color] duration-300 ease-numera ${
                isActive
                  ? 'w-5 bg-accent'
                  : isDone
                    ? 'w-1.5 bg-fg-2'
                    : 'w-1.5 bg-fg/15'
              }`}
            />
            {stepNum < totalSteps && (
              <div
                className={`h-px w-4 transition-[background-color] duration-300 ease-numera ${
                  isDone ? 'bg-fg/35' : 'bg-fg/10'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
