import React from 'react';
import { Button } from '../Button/Button.tsx';

interface ExperimentFooterProps {
  onAbort: () => void;
  onNext?: () => void;
  nextLabel?: React.ReactNode;
  nextDisabled?: boolean;
  nextVariant?: 'primary' | 'secondary' | 'neutral' | 'destructive';
}

export function ExperimentFooter({
  onAbort,
  onNext,
  nextLabel,
  nextDisabled = false,
  nextVariant = 'primary',
}: ExperimentFooterProps) {
  return (
    <footer className="experiment-page-footer">
      <Button onClick={onAbort} variant="destructive-ghost" size="md">
        Abort Experiment
      </Button>
      {onNext && nextLabel && (
        <Button
          onClick={onNext}
          disabled={nextDisabled}
          variant={nextVariant}
          size="md"
        >
          {nextLabel}
        </Button>
      )}
    </footer>
  );
}
