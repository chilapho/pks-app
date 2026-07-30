import './ProgressBar.css';
interface ProgressBarProps {
  currentStep: number; // 1 to 4
  onStepClick?: (step: number) => void;
  children?: React.ReactNode;
  maxStepReached?: number;
}
export function ProgressBar({ currentStep, onStepClick, children, maxStepReached = 1 }: ProgressBarProps) {
  const steps = ['Profile', 'Briefing', 'Experiment', 'Debriefing'];
  return (
    <div className="progress-bar-container">
      <div className="progress-bar-inner">
        <div className="progress-bar-track-wrapper">
          {/* Background Track */}
          <div className="progress-bar-bg-track" />

          {/* Active Track */}
          <div
            className="progress-bar-active-track"
            style={{
              width: `calc(${(currentStep - 1) / (steps.length - 1) * 100}% - 2rem)`
            }} />


          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isActive = stepNumber === currentStep;
            const isPast = stepNumber < currentStep;
            const isClickable = stepNumber <= maxStepReached;
            const circleStateClass = isActive ?
              'active' :
              isPast ?
                'past' :
                'future';
            const labelStateClass = isActive ?
              'active' :
              isPast ?
                'past' :
                'future';
            return (
              <div
                key={step}
                className="progress-step"
                onClick={() => isClickable && onStepClick?.(stepNumber)}
                style={{
                  cursor: isClickable ? 'pointer' : 'not-allowed',
                  opacity: isClickable ? 1 : 0.5,
                }}
              >
                <div className={`progress-step-circle ${circleStateClass}`}>
                  {stepNumber}
                </div>
                <span className={`progress-step-label ${labelStateClass}`}>
                  {step}
                </span>
              </div>);

          })}
        </div>
      </div>
      {children}
    </div>
  );
}