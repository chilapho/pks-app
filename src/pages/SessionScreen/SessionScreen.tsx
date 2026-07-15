import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Play, Square, Check } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal.tsx';
import { SearchableSelect } from '../../components/SearchableSelect/SearchableSelect.tsx';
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
  const [showResetModal, setShowResetModal] = useState(false);
  const [isSimulatingDelay, setIsSimulatingDelay] = useState(false);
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
    setIsSimulatingDelay(false);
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
    setIsSimulatingDelay(false);
    onReset();
  };
  return (
    <div className="session-screen-container">
      <SurfaceCard>
        <div className="type-field">
          <label className="type-label" htmlFor="exercise-type">Exercise Type</label>
          <SearchableSelect
            id="exercise-type"
            value={exerciseType}
            onChange={(val) => setExerciseType(val)}
            options={[
              { value: 'normal pace', label: 'Normal pace' },
              { value: 'large steps', label: 'Large steps' },
              { value: 'very large steps', label: 'Very large steps' },
            ]}
            allowCustom={true}
            placeholder="Select, search or type custom exercise type..."
          />
        </div>

        <div className="notes-field">
          <label className="notes-label" htmlFor="session-notes">Notes &amp; Annotations</label>
          <textarea
            id="session-notes"
            className="notes-textarea"
            placeholder="Add any observations or annotations here before you start the exercise…"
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
              {isRecording ? 'Exercise Active' : 'Standby'}
            </span>
          </div>
        </div>

        <div className="session-graph-container">
          {isRecording || !recordingStartedAt || !hasData || !signalData || isSimulatingDelay ? (
            <div className="session-graph-processing">
              <div className="processing-spinner"></div>
              {isRecording && (
                <div className="processing-timer">
                  {formatTime(elapsedSeconds)}
                </div>
              )}
              <p className="processing-text">
                {isRecording
                  ? 'Exercise in progress...'
                  : !recordingStartedAt
                    ? 'Waiting for exercise to start...'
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
            <Button onClick={() => setShowResetModal(true)} disabled={!recordingStartedAt || isSimulatingDelay} variant="destructive" className="px-6 py-3">
              Restart Exercise
            </Button>
            <div className="recording-controls-right">
              <Button onClick={handleNext} disabled={isRecording || !recordingStartedAt || isSimulatingDelay} variant="outline" className="px-6 py-3">
                Next Exercise
              </Button>
              {!recordingStartedAt || isRecording ? (
                <Button
                  onClick={async () => {
                    if (isRecording) {
                      setIsRecording(false);
                      setRecordingEndedAt(new Date().toISOString());
                      setIsSimulatingDelay(true);
                      setTimeout(() => {
                        setIsSimulatingDelay(false);
                      }, 3000);
                      if (onStopRecording) {
                        await onStopRecording();
                      }
                    } else {
                      setIsRecording(true);
                      setRecordingStartedAt(new Date().toISOString());
                      setRecordingEndedAt(null);
                      setIsSimulatingDelay(false);
                      if (onStartRecording) {
                        await onStartRecording({ notes, type: exerciseType });
                      }
                    }
                  }}
                  variant={isRecording ? 'secondary' : 'primary'}
                  className="recording-action-btn px-6 py-3"
                >
                  {isRecording ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  {isRecording ? 'Stop Exercise' : 'Start Exercise'}
                </Button>
              ) : (
                <Button disabled variant="soft" className="recording-action-btn px-6 py-3">
                  <Check className="w-5 h-5" />
                  Completed
                </Button>
              )}
            </div>
          </div>
 
          {/* Navigation Controls */}
          <div className="navigation-controls">
            <Button
              onClick={() => setShowAbortModal(true)}
              variant="destructive"
              size="md">
 
              Abort Experiment
            </Button>
            <Button onClick={handleComplete} disabled={isRecording || (!recordingStartedAt && exercises.length === 0)} variant="primary" size="md">
              Complete Experiment
            </Button>
          </div>
        </div>
      </SurfaceCard>
 
      {exercises.length > 0 && (
        <SurfaceCard className="completed-exercises-card" padding="p-6">
          <h3 className="completed-exercises-title">
            Completed Exercises ({exercises.length})
          </h3>
          <div className="completed-exercises-grid">
            {exercises.map((ex) => {
              const start = ex.recordingStartedAt ? new Date(ex.recordingStartedAt).getTime() : 0;
              const end = ex.recordingEndedAt ? new Date(ex.recordingEndedAt).getTime() : 0;
              const durationSec = Math.max(0, Math.floor((end - start) / 1000));
              return (
                <div
                  key={ex.id}
                  className="completed-exercise-item"
                >
                  <div className="completed-exercise-left">
                    <span className="completed-exercise-badge">
                      Ex #{ex.properties?.exerciseNumber || '—'}
                    </span>
                    <span className="completed-exercise-type">
                      {ex.properties?.type || 'normal pace'}
                    </span>
                    {ex.properties?.notes && (
                      <span className="completed-exercise-notes">
                        {ex.properties.notes}
                      </span>
                    )}
                  </div>
                  <div className="completed-exercise-right">
                    <span>{formatTime(durationSec)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      )}

      <ConfirmModal
        isOpen={showAbortModal}
        title="Abort Experiment?"
        message="Are you sure you want to abort the current experiment? All unsaved data will be lost and you will be returned to the list of experiments."
        confirmLabel="Yes, Abort"
        onConfirm={onAbort}
        onCancel={() => setShowAbortModal(false)}
      />

      <ConfirmModal
        isOpen={showResetModal}
        title="Restart Exercise?"
        message="Are you sure you want to restart the current exercise? This will discard any data recorded so far for this exercise."
        confirmLabel="Yes, Restart"
        onConfirm={() => {
          setShowResetModal(false);
          handleReset();
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </div>);
}