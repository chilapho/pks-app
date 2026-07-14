import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Play, Square } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal.tsx';
import type { Exercise, ExerciseData } from '../../lib/types.ts';
import { fetcher, API_BASE } from '../../lib/api.ts';
import { SignalChart } from '../../components/SignalChart/SignalChart.tsx';
import './SessionScreen.css';

interface SessionScreenProps {
  graphResetSignal: number
  onNext: () => void
  onComplete: () => void
  onAbort: () => void
  onReset: () => void
  notes: string
  setNotes: (notes: string) => void
  exerciseNumber: number
  setExerciseNumber: React.Dispatch<React.SetStateAction<number>>
  onSaveExercise: (exercise: Partial<Exercise>) => void
  onStartRecording?: (props: { notes: string; type: string }) => Promise<void>
  onStopRecording?: () => Promise<void>
  exercises: Exercise[]
  isRecording: boolean
  setIsRecording: (isRec: boolean) => void
  recordingStartedAt: string | null
  setRecordingStartedAt: (val: string | null) => void
  recordingEndedAt: string | null
  setRecordingEndedAt: (val: string | null) => void
  activeExerciseId: string | null
  backendExperimentId: string | null
}

export function SessionScreen({
  graphResetSignal: _,
  onNext,
  onComplete,
  onAbort,
  onReset,
  notes,
  setNotes,
  setExerciseNumber,
  onSaveExercise,
  onStartRecording,
  onStopRecording,
  exercises,
  isRecording,
  setIsRecording,
  recordingStartedAt,
  setRecordingStartedAt,
  recordingEndedAt,
  setRecordingEndedAt,
  activeExerciseId,
  backendExperimentId,
}: SessionScreenProps) {
  const [showAbortModal, setShowAbortModal] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [exerciseType, setExerciseType] = useState('normal pace');

  useEffect(() => {
    if (!isRecording || !recordingStartedAt) {
      setElapsedSeconds(0);
      return;
    }

    const startMs = new Date(recordingStartedAt).getTime();
    const updateTimer = () => {
      const diffSecs = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      setElapsedSeconds(diffSecs);
    };
    updateTimer();

    const interval = setInterval(updateTimer, 250);
    return () => clearInterval(interval);
  }, [isRecording, recordingStartedAt]);

  const formatTime = (secs: number) => {
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  // Poll exercises list when recording has stopped to wait for hasData to be true
  const { data: sessionExercises } = useSWR<Exercise[]>(
    backendExperimentId && !isRecording && recordingStartedAt ? `${API_BASE}/experiments/${backendExperimentId}/exercises` : null,
    fetcher,
    { refreshInterval: 1000 }
  );

  const activeExerciseOnBackend = sessionExercises?.find(ex => ex.id === activeExerciseId);
  const hasData = activeExerciseOnBackend?.hasData === true;

  const { data: signalData } = useSWR<ExerciseData>(
    hasData ? `${API_BASE}/exercises/${activeExerciseId}/data` : null,
    fetcher
  );

  // Process data points for charts
  const mouthOpeningValues = signalData?.mouthOpening?.values || [];
  const mouthChartData = mouthOpeningValues.map(([vertical, horizontal], i) => ({
    index: i,
    vertical: parseFloat(vertical.toFixed(3)),
    horizontal: parseFloat(horizontal.toFixed(3)),
  }));

  const soundPressureValues = signalData?.soundPressure?.values || [];
  const volumeChartData = soundPressureValues.map((v, i) => ({
    index: i,
    volume: parseFloat(v.toFixed(2)),
  }));

  const speedValues = signalData?.footSpeed?.values || [];
  const speedChartData = speedValues.map((speed, i) => ({
    index: i,
    speed: parseFloat(speed.toFixed(2)),
  }));

  const handleNext = () => {
    // Always stop any active recording before advancing
    setIsRecording(false);
    onSaveExercise({
      recordingStartedAt,
      recordingEndedAt: recordingEndedAt || (isRecording ? new Date().toISOString() : null),
      properties: { notes, type: exerciseType }
    });
    setRecordingStartedAt(null);
    setRecordingEndedAt(null);
    setNotes('');
    setExerciseType('normal pace');
    setExerciseNumber((prev) => prev + 1);
    onNext();
  };

  const handleComplete = () => {
    // Always stop any active recording before completing
    setIsRecording(false);
    if (recordingStartedAt) {
      onSaveExercise({
        recordingStartedAt,
        recordingEndedAt: recordingEndedAt || (isRecording ? new Date().toISOString() : null),
        properties: { notes, type: exerciseType }
      });
    }
    onComplete();
  };

  const handleReset = () => {
    // Always stop any active recording before resetting
    setIsRecording(false);
    setRecordingStartedAt(null);
    setRecordingEndedAt(null);
    onReset();
  };
  return (
    <div className="session-screen-container">
      <SurfaceCard>
        <div className="type-field">
          <label className="type-label" htmlFor="exercise-type">Exercise Type</label>
          <select
            id="exercise-type"
            value={exerciseType}
            onChange={(e) => setExerciseType(e.target.value)}
          >
            <option value="normal pace">Normal pace</option>
            <option value="large steps">Large steps</option>
            <option value="very large steps">Very large steps</option>
          </select>
        </div>

        <div className="notes-field">
          <label className="notes-label" htmlFor="session-notes">Notes &amp; Annotations</label>
          <textarea
            id="session-notes"
            className="notes-textarea"
            placeholder="Add any observations or annotations here before you start recording…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="session-header">
          <h2 className="session-title">Collected Data</h2>
          <div className="session-status">
            <span className="status-dot-wrapper">
              {isRecording && <span className="status-dot-ping"></span>}
              <span
                className={`status-dot ${isRecording ? 'active' : 'standby'}`}>
              </span>
            </span>
            <span className="status-text">
              {isRecording ? 'Recording Active' : 'Standby'}
            </span>
          </div>
        </div>

        <div className="session-graph-container">
          {isRecording || !recordingStartedAt || !hasData || !signalData ? (
            <div className="session-graph-processing">
              <div className="processing-spinner"></div>
              {isRecording && (
                <div className="processing-timer">
                  {formatTime(elapsedSeconds)}
                </div>
              )}
              <p className="processing-text">
                {isRecording
                  ? 'Recording in progress...'
                  : !recordingStartedAt
                  ? 'Waiting for recording to start...'
                  : 'Data is processing on backend...'}
              </p>
            </div>
          ) : (
            <div className="session-charts-vertical">
              {/* Chart 1: Mouth Opening */}
              <SignalChart
                title="Mouth Opening"
                syncId="session-detail-sync"
                data={mouthChartData}
                showLegend
                useCard={false}
                lines={[
                  { dataKey: 'vertical', stroke: '#8fa482', name: 'Vertical' },
                  { dataKey: 'horizontal', stroke: '#6b4a22', name: 'Horizontal' }
                ]}
                refLines={[
                  ...(signalData.aggregates?.averages?.mouthOpeningVertical !== undefined ? [{ y: signalData.aggregates.averages.mouthOpeningVertical, stroke: '#8fa482', label: 'Avg Vert' } as const] : []),
                  ...(signalData.aggregates?.averages?.mouthOpeningHorizontal !== undefined ? [{ y: signalData.aggregates.averages.mouthOpeningHorizontal, stroke: '#6b4a22', label: 'Avg Horiz', position: 'insideBottomLeft' as const }] : [])
                ]}
              />

              {/* Chart 2: Volume */}
              <SignalChart
                title="Volume (Sound Pressure)"
                syncId="session-detail-sync"
                data={volumeChartData}
                useCard={false}
                yUnit={` ${signalData.soundPressure?.unit || 'dB'}`}
                lines={[
                  { dataKey: 'volume', stroke: '#8fa482', name: 'Volume' }
                ]}
                refLines={[
                  ...(signalData.aggregates?.averages?.soundPressure !== undefined ? [{ y: signalData.aggregates.averages.soundPressure, stroke: '#6b4a22', label: 'Avg' } as const] : []),
                  ...(signalData.aggregates?.medians?.soundPressure !== undefined ? [{ y: signalData.aggregates.medians.soundPressure, stroke: '#8fa482', label: 'Med', position: 'insideBottomLeft' as const }] : [])
                ]}
              />

              {/* Chart 3: Foot Speed */}
              <SignalChart
                title="Foot Speed"
                syncId="session-detail-sync"
                data={speedChartData}
                useCard={false}
                yUnit={` ${signalData.footSpeed?.unit || 'cm/s'}`}
                lines={[
                  { dataKey: 'speed', stroke: '#8fa482', name: 'Speed' }
                ]}
                refLines={[
                  ...(signalData.aggregates?.averages?.footSpeed !== undefined ? [{ y: signalData.aggregates.averages.footSpeed, stroke: '#8fa482', label: 'Avg Speed' } as const] : [])
                ]}
              />
            </div>
          )}
        </div>

        <div className="session-controls-wrapper">
          {/* Recording Controls */}
          <div className="recording-controls">
            <Button
              onClick={async () => {
                setIsRecording(true);
                setRecordingStartedAt(new Date().toISOString());
                setRecordingEndedAt(null);
                if (onStartRecording) {
                  await onStartRecording({ notes, type: exerciseType });
                }
              }}
              disabled={isRecording || !!recordingStartedAt}
              variant="secondary"
              className="px-6 py-3">

              <Play className="w-5 h-5" />
              Start Recording
            </Button>
            <Button
              onClick={async () => {
                setIsRecording(false);
                setRecordingEndedAt(new Date().toISOString());
                if (onStopRecording) {
                  await onStopRecording();
                }
              }}
              disabled={!isRecording}
              variant="soft"
              className="px-6 py-3">

              <Square className="w-5 h-5" />
              Stop Recording
            </Button>
            <Button onClick={handleReset} variant="outline" className="px-6 py-3">
              Restart Recording
            </Button>
          </div>

          {/* Navigation Controls */}
          <div className="navigation-controls">
            <div className="navigation-right">
              <Button
                onClick={() => setShowAbortModal(true)}
                variant="outline"
                size="md">

                Abort Experiment
              </Button>
              <Button onClick={handleNext} disabled={isRecording || !recordingStartedAt} variant="outline" size="md">
                Next
              </Button>
              <Button onClick={handleComplete} disabled={isRecording || (!recordingStartedAt && exercises.length === 0)} variant="primary" size="md">
                Complete Experiment
              </Button>
            </div>
          </div>
        </div>
      </SurfaceCard>

      <ConfirmModal
        isOpen={showAbortModal}
        title="Abort Experiment?"
        message="Are you sure you want to abort the current experiment? All unsaved data will be lost and you will be returned to the list of experiments."
        confirmLabel="Yes, Abort"
        onConfirm={onAbort}
        onCancel={() => setShowAbortModal(false)}
      />
    </div>);

}