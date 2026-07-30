import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Play, Square, ArrowRight } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal.tsx';
import { SearchableSelect } from '../../components/SearchableSelect/SearchableSelect.tsx';
import type { Exercise, ExerciseData } from '../../lib/types.ts';
import { fetcher, API_BASE } from '../../lib/api.ts';
import { SignalChart } from '../../components/SignalChart/SignalChart.tsx';
import './Exercises.css';

interface ExercisesProps {
  graphResetSignal: number
  onNext: () => void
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

export function Exercises({
  graphResetSignal: _,
  onNext,
  onReset,
  notes,
  setNotes,
  exerciseNumber,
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
}: ExercisesProps) {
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
  const { data: exerciseList } = useSWR<Exercise[]>(
    backendExperimentId && !isRecording && recordingStartedAt ? `${API_BASE}/experiments/${backendExperimentId}/exercises` : null,
    fetcher,
    { refreshInterval: 1000 }
  );

  const activeExerciseOnBackend = exerciseList?.find(ex => ex.id === activeExerciseId);
  const hasData = activeExerciseOnBackend?.hasData === true;

  const { data: signalData } = useSWR<ExerciseData>(
    hasData ? `${API_BASE}/exercises/${activeExerciseId}/data` : null,
    fetcher
  );

  // Process data points for charts using sampleRate in each data set of ExerciseData
  const mouthOpeningValues = signalData?.mouthOpening?.values || [];
  const mouthSampleRate = signalData?.mouthOpening?.sampleRate || 1;
  const mouthChartData = mouthOpeningValues.map(([vertical, horizontal], i) => ({
    time: parseFloat((i / mouthSampleRate).toFixed(2)),
    index: i,
    vertical: parseFloat(vertical.toFixed(3)),
    horizontal: parseFloat(horizontal.toFixed(3)),
  }));

  const soundPressureValues = signalData?.soundPressure?.values || [];
  const soundPressureSampleRate = signalData?.soundPressure?.sampleRate || 1;
  const volumeChartData = soundPressureValues.map((v, i) => ({
    time: parseFloat((i / soundPressureSampleRate).toFixed(2)),
    index: i,
    volume: parseFloat(v.toFixed(2)),
  }));

  const speedValues = signalData?.footSpeed?.values || [];
  const speedSampleRate = signalData?.footSpeed?.sampleRate || 1;
  const speedChartData = speedValues.map((speed, i) => ({
    time: parseFloat((i / speedSampleRate).toFixed(2)),
    index: i,
    speed: parseFloat(speed.toFixed(2)),
  }));

  const stepLengthsValues = signalData?.aggregates?.stepLengths?.values || [];
  const stepLengthsChartData = stepLengthsValues.map((len, i) => ({
    step: i + 1,
    length: parseFloat(len.toFixed(2)),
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

    // Scroll to top
    const appMain = document.querySelector('.app-main');
    if (appMain) {
      appMain.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    onNext();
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
    <div className="exercises-container">
      <div className="exercise-header">
        <h1 className="exercise-title">Exercise #{exerciseNumber}</h1>
      </div>
      <SurfaceCard>
        <div className="type-field">
          <label className="type-label" htmlFor="exercise-type">Exercise Type</label>
          <SearchableSelect
            id="exercise-type"
            value={exerciseType}
            disabled={!!recordingStartedAt}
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
          <label className="notes-label" htmlFor="exercises-notes">Notes &amp; Annotations</label>
          <textarea
            id="exercises-notes"
            className="notes-textarea"
            placeholder="Add any observations or annotations here before you start the exercise…"
            value={notes}
            disabled={!!recordingStartedAt}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="exercises-header">
          <h2 className="exercises-title">Collected Data</h2>
          <div className="exercises-status">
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

        <div className="exercises-graph-container">
          {isRecording || !recordingStartedAt || !hasData || !signalData || isSimulatingDelay ? (
            <div className="exercises-graph-processing">
              {(isRecording || recordingStartedAt) && (
                <div className="processing-spinner"></div>
              )}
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
            <div className="exercises-charts-vertical">
              {/* Chart 1: Mouth Opening */}
              <SignalChart
                title="Mouth Opening"
                syncId="exercises-detail-sync"
                data={mouthChartData}
                showLegend
                useCard={false}
                lines={[
                  { dataKey: 'vertical', stroke: '#8fa482', name: 'Vertical' },
                  { dataKey: 'horizontal', stroke: '#6b4a22', name: 'Horizontal' }
                ]}
              />

              {/* Chart 2: Volume */}
              <SignalChart
                title="Volume (Sound Pressure)"
                syncId="exercises-detail-sync"
                data={volumeChartData}
                useCard={false}
                yUnit={` ${signalData.soundPressure?.unit || 'dB'}`}
                lines={[
                  { dataKey: 'volume', stroke: '#8fa482', name: 'Volume' }
                ]}
              />

              {/* Chart 3: Foot Speed */}
              <SignalChart
                title="Foot Speed"
                syncId="exercises-detail-sync"
                data={speedChartData}
                useCard={false}
                yUnit={` ${signalData.footSpeed?.unit || 'cm/s'}`}
                lines={[
                  { dataKey: 'speed', stroke: '#8fa482', name: 'Speed' }
                ]}
              />

              {/* Chart 4: Step Lengths (Unsynced Bar Chart) */}
              <SignalChart
                title="Step Lengths"
                chartType="bar"
                data={stepLengthsChartData}
                useCard={false}
                xAxisKey="step"
                xAxisFormatter={(val) => `Step ${val}`}
                yUnit={` ${signalData.aggregates?.stepLengths?.unit || 'cm'}`}
                lines={[
                  { dataKey: 'length', stroke: '#6b4a22', fill: '#8fa482', name: 'Step Length' }
                ]}
              />
            </div>
          )}
        </div>

        <div className="exercises-controls-wrapper">
          {/* Recording Controls */}
          <div className="recording-controls">
            {recordingStartedAt && !isRecording && !isSimulatingDelay ? (
              <Button onClick={() => setShowResetModal(true)} variant="destructive" className="px-6 py-3">
                Restart Exercise
              </Button>
            ) : (
              <div />
            )}
            <div className="recording-controls-right">
              {!recordingStartedAt ? (
                <Button
                  onClick={async () => {
                    setIsRecording(true);
                    setRecordingStartedAt(new Date().toISOString());
                    setRecordingEndedAt(null);
                    setIsSimulatingDelay(false);
                    if (onStartRecording) {
                      await onStartRecording({ notes, type: exerciseType });
                    }
                  }}
                  variant="primary"
                  className="recording-action-btn px-6 py-3"
                >
                  <Play className="w-5 h-5" />
                  Start Exercise
                </Button>
              ) : isRecording ? (
                <Button
                  onClick={async () => {
                    setIsRecording(false);
                    setRecordingEndedAt(new Date().toISOString());
                    setIsSimulatingDelay(true);
                    setTimeout(() => {
                      setIsSimulatingDelay(false);
                    }, 3000);
                    if (onStopRecording) {
                      await onStopRecording();
                    }
                  }}
                  variant="secondary"
                  className="recording-action-btn px-6 py-3"
                >
                  <Square className="w-5 h-5" />
                  Stop Exercise
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={isSimulatingDelay}
                  variant="primary"
                  className="recording-action-btn px-6 py-3"
                >
                  <ArrowRight className="w-5 h-5" />
                  Next Exercise
                </Button>
              )}
            </div>
          </div>
        </div>
      </SurfaceCard>

      {exercises.length > 0 && (
        <SurfaceCard className="completed-exercises-card" padding="p-8">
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