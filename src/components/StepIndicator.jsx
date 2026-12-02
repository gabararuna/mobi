export default function StepIndicator({ currentStep, totalSteps }) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2" aria-label={`Passo ${currentStep} de ${totalSteps}`}>
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNum = i + 1
        const isDone = currentStep > stepNum
        const isActive = currentStep === stepNum

        return (
          <div key={stepNum} className="flex items-center gap-1.5 sm:gap-2">
            <div
              className={`h-1.5 rounded-full shrink-0 transition-[width,background-color] duration-300 ease-numera ${
                isActive
                  ? 'w-5 bg-fg'
                  : isDone
                    ? 'w-1.5 bg-positive'
                    : 'w-1.5 bg-fg/18'
              }`}
            />
            {stepNum < totalSteps && (
              <div
                className={`h-px w-4 sm:w-5 transition-[background-color] duration-300 ease-numera ${
                  isDone ? 'bg-positive/55' : 'bg-fg/12'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
