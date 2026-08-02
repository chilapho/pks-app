import { useState } from 'react';
import useSWR from 'swr';
import { useLocation } from 'wouter';
import { ArrowLeft, Download, Tag, Trash2 } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { SkeletonLoader } from '../../components/SkeletonLoader/SkeletonLoader.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { fetcher, API_BASE } from '../../lib/api.ts';
import type { Experiment, Exercise, ExerciseData } from '../../lib/types.ts';
import { KebabMenu } from '../../components/KebabMenu/KebabMenu.tsx';
import { ParticipantProfileCard } from '../../components/ParticipantProfileCard/ParticipantProfileCard.tsx';
import { SignalChart } from '../../components/SignalChart/SignalChart.tsx';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal.tsx';
import './ExerciseDetail.css';

interface ExerciseDetailProps {
  experimentId: string;
  exerciseId: string;
}

export function ExerciseDetail({ experimentId, exerciseId }: ExerciseDetailProps) {
  const [, setLocation] = useLocation();
  const [isExporting, setIsExporting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAverage, setShowAverage] = useState<boolean>(true);
  const [showMedian, setShowMedian] = useState<boolean>(true);

  // 1. Fetch Experiment Details (for candidate profile)
  const {
    data: experiment,
    error: expError,
    isLoading: expLoading,
  } = useSWR<Experiment>(
    `${API_BASE}/experiments/${experimentId}`,
    fetcher
  );

  // 2. Fetch Exercises to find exercise number and tags
  const {
    data: exercises,
    error: exListError,
    isLoading: exListLoading,
  } = useSWR<Exercise[]>(
    `${API_BASE}/experiments/${experimentId}/exercises`,
    fetcher
  );

  // 3. Fetch Exercise Signal Data
  const {
    data: signalData,
    error: dataError,
    isLoading: dataLoading,
  } = useSWR<ExerciseData>(
    `${API_BASE}/exercises/${exerciseId}/data`,
    fetcher
  );

  const isLoading = expLoading || exListLoading || dataLoading;
  const error =
    expError?.message ??
    exListError?.message ??
    dataError?.message ??
    null;

  const currentExercise = exercises?.find((e) => e.id === exerciseId);
  const exerciseNumber = exercises
    ? (() => { const idx = exercises.findIndex((e) => e.id === exerciseId); return idx !== -1 ? idx + 1 : '—'; })()
    : '—';

  const handleExport = () => {
    setIsExporting(true);
    alert(`Exporting processed signal data for Exercise ${exerciseNumber}.\nDownload will start shortly...`);
    setTimeout(() => setIsExporting(false), 1000);
  };

  const handleDeleteExercise = async () => {
    try {
      await fetch(`${API_BASE}/exercises/${exerciseId}`, {
        method: 'DELETE',
      });
      setLocation(`/experiments/${experimentId}`);
    } catch (err) {
      console.error('Failed to delete exercise:', err);
      alert('Failed to delete exercise.');
    } finally {
      setShowDeleteModal(false);
    }
  };

  if (isLoading) {
    return (
      <SkeletonLoader blocks={[
        { variant: 'header' },
        { variant: 'card' },
        { variant: 'card' },
        { variant: 'grid' },
      ]} />
    );
  }

  if (error || !experiment || !currentExercise || !signalData) {
    return (
      <div className="exercise-detail-error">
        <ArrowLeft className="back-icon" onClick={() => setLocation(`/experiments/${experimentId}`)} />
        <h2 className="error-title">Exercise Data Not Found</h2>
        <p className="error-description">{error || 'The exercise details or signal data could not be loaded.'}</p>
        <Button onClick={() => setLocation(`/experiments/${experimentId}`)} variant="primary">
          Back to Experiment
        </Button>
      </div>
    );
  }

  // Pre-process recharts data points using sampleRate from each data set of ExerciseData:
  // 1. Volume (Sound Pressure)
  const soundPressureValues = signalData.soundPressure?.values || [];
  const soundPressureSampleRate = signalData.soundPressure?.sampleRate || 1;
  const volumeChartData = soundPressureValues.map((v, i) => ({
    time: parseFloat((i / soundPressureSampleRate).toFixed(2)),
    index: i,
    volume: parseFloat(v.toFixed(2)),
  }));

  // 2. Mouth Opening (Vertical vs Horizontal)
  const mouthOpeningValues = signalData.mouthOpening?.values || [];
  const mouthOpeningSampleRate = signalData.mouthOpening?.sampleRate || 1;
  const mouthChartData = mouthOpeningValues.map(([vertical, horizontal], i) => ({
    time: parseFloat((i / mouthOpeningSampleRate).toFixed(2)),
    index: i,
    vertical: parseFloat(vertical.toFixed(3)),
    horizontal: parseFloat(horizontal.toFixed(3)),
  }));

  // 4. Foot Speed
  const speedValues = signalData.footSpeed?.values || [];
  const speedSampleRate = signalData.footSpeed?.sampleRate || 1;
  const speedChartData = speedValues.map((speed, i) => ({
    time: parseFloat((i / speedSampleRate).toFixed(2)),
    index: i,
    speed: parseFloat(speed.toFixed(2)),
  }));

  // 5. Step Lengths (from aggregates)
  const stepLengthsValues = signalData.aggregates?.stepLengths?.values || [];
  const stepLengthsChartData = stepLengthsValues.map((len, i) => ({
    step: i + 1,
    length: parseFloat(len.toFixed(2)),
  }));

  const exerciseType = currentExercise.properties?.type || currentExercise.properties?.tags || 'normal pace';

  return (
    <div className="exercise-detail-container">
      {/* Top Navigation Row */}
      <div className="detail-nav-row">
        <button
          onClick={() => setLocation(`/experiments/${experimentId}`)}
          className="back-btn"
          title="Back to Experiment"
        >
          <ArrowLeft className="exercise-detail-back-icon" />
          <span>Back to Experiment</span>
        </button>
      </div>

      {/* Header Info Section */}
      <SurfaceCard className="metadata-card">
        <div className="detail-title-wrapper">
          <div className="detail-title-left">
            <div className="experiment-badge">Experiment ID: {experiment.patientNumber || experimentId.slice(0, 8)}</div>
            <h1 className="detail-title">Exercise #{exerciseNumber}</h1>
          </div>
          <div className="kebab-menu-wrapper">
            <KebabMenu
              items={[
                {
                  label: 'Export Exercise',
                  icon: <Download className="exercise-detail-action-icon" />,
                  onClick: handleExport,
                  disabled: isExporting,
                },
                {
                  label: 'Delete Exercise',
                  icon: <Trash2 className="exercise-detail-action-icon" />,
                  onClick: () => setShowDeleteModal(true),
                  variant: 'danger',
                },
              ]}
            />
          </div>
        </div>
        <div className="tags-container">
          <Tag className="exercise-detail-tag-icon" />
          <span className="tags-label">Exercise Type:</span>
          <span className="tags-value capitalize">{exerciseType}</span>
        </div>
      </SurfaceCard>

      {/* Candidate Profile Section */}
      <ParticipantProfileCard
        experiment={experiment}
        title="Candidate Profile"
        titleClassName="section-title"
        className="profile-card"
        padding="p-6"
      />

      {/* Notes & Annotations Section */}
      <SurfaceCard className="notes-card" padding="p-6">
        <h2 className="section-title">Notes and Annotations</h2>
        <div className="notes-box">
          <p className="notes-content">
            {currentExercise.properties?.notes || 'No notes recorded for this exercise.'}
          </p>
        </div>
      </SurfaceCard>

      {/* Chart Display Controls */}
      <SurfaceCard className="chart-controls-card" padding="p-6">
        <div className="chart-controls-row">
          <span className="controls-label">Reference Lines:</span>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showAverage}
              onChange={(e) => setShowAverage(e.target.checked)}
              className="checkbox-input"
            />
            <span className="checkbox-text">Show Average (Avg)</span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showMedian}
              onChange={(e) => setShowMedian(e.target.checked)}
              className="checkbox-input"
            />
            <span className="checkbox-text">Show Median (Med)</span>
          </label>
        </div>
      </SurfaceCard>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Chart 1: Mouth Opening */}
        <SignalChart
          title="Mouth Opening"
          syncId="exercise-detail-sync"
          data={mouthChartData}
          showLegend
          height={260}
          lines={[
            { dataKey: 'vertical', stroke: '#8fa482', name: 'Vertical' },
            { dataKey: 'horizontal', stroke: '#6b4a22', name: 'Horizontal' }
          ]}
          refLines={[
            ...(showAverage && signalData.aggregates?.averages?.mouthOpeningVertical !== undefined ? [{ y: signalData.aggregates.averages.mouthOpeningVertical, stroke: '#8fa482', label: 'Avg Vertical', strokeDasharray: '6 3' } as const] : []),
            ...(showAverage && signalData.aggregates?.averages?.mouthOpeningHorizontal !== undefined ? [{ y: signalData.aggregates.averages.mouthOpeningHorizontal, stroke: '#6b4a22', label: 'Avg Horizontal', position: 'insideBottomLeft' as const, strokeDasharray: '6 3' }] : []),
            ...(showMedian && signalData.aggregates?.medians?.mouthOpeningVertical !== undefined ? [{ y: signalData.aggregates.medians.mouthOpeningVertical, stroke: '#8fa482', label: 'Med Vertical', strokeDasharray: '2 2' } as const] : []),
            ...(showMedian && signalData.aggregates?.medians?.mouthOpeningHorizontal !== undefined ? [{ y: signalData.aggregates.medians.mouthOpeningHorizontal, stroke: '#6b4a22', label: 'Med Horizontal', position: 'insideBottomLeft' as const, strokeDasharray: '2 2' }] : []),
          ]}
        />

        {/* Chart 2: Volume */}
        <SignalChart
          title="Volume (Sound Pressure)"
          syncId="exercise-detail-sync"
          data={volumeChartData}
          height={260}
          yUnit={` ${signalData.soundPressure?.unit || 'dB'}`}
          lines={[
            { dataKey: 'volume', stroke: '#8fa482', name: 'Volume' }
          ]}
          refLines={[
            ...(showAverage && signalData.aggregates?.averages?.soundPressure !== undefined ? [{ y: signalData.aggregates.averages.soundPressure, stroke: '#6b4a22', label: 'Avg', strokeDasharray: '6 3' } as const] : []),
            ...(showMedian && signalData.aggregates?.medians?.soundPressure !== undefined ? [{ y: signalData.aggregates.medians.soundPressure, stroke: '#8fa482', label: 'Med', position: 'insideBottomLeft' as const, strokeDasharray: '2 2' }] : [])
          ]}
        />

        {/* Chart 3: Foot Speed */}
        <SignalChart
          title="Foot Speed"
          syncId="exercise-detail-sync"
          data={speedChartData}
          height={260}
          yUnit={` ${signalData.footSpeed?.unit || 'cm/s'}`}
          lines={[
            { dataKey: 'speed', stroke: '#8fa482', name: 'Speed' }
          ]}
          refLines={[
            ...(showAverage && signalData.aggregates?.averages?.footSpeed !== undefined ? [{ y: signalData.aggregates.averages.footSpeed, stroke: '#8fa482', label: 'Avg Speed', strokeDasharray: '6 3' } as const] : []),
            ...(showMedian && signalData.aggregates?.medians?.footSpeed !== undefined ? [{ y: signalData.aggregates.medians.footSpeed, stroke: '#6b4a22', label: 'Med Speed', position: 'insideBottomLeft' as const, strokeDasharray: '2 2' }] : [])
          ]}
        />

        {/* Chart 4: Step Lengths (Unsynced Bar Chart) */}
        <SignalChart
          title="Step Lengths"
          chartType="bar"
          data={stepLengthsChartData}
          height={260}
          xAxisKey="step"
          xAxisFormatter={(val) => `Step ${val}`}
          yUnit={` ${signalData.aggregates?.stepLengths?.unit || 'cm'}`}
          lines={[
            { dataKey: 'length', stroke: '#6b4a22', fill: '#8fa482', name: 'Step Length' }
          ]}
          refLines={[
            ...(showAverage && signalData.aggregates?.averages?.stepLength !== undefined ? [{ y: signalData.aggregates.averages.stepLength, stroke: '#8fa482', label: 'Avg Step', strokeDasharray: '6 3' } as const] : []),
            ...(showMedian && signalData.aggregates?.medians?.stepLength !== undefined ? [{ y: signalData.aggregates.medians.stepLength, stroke: '#6b4a22', label: 'Med Step', position: 'insideBottomLeft' as const, strokeDasharray: '2 2' }] : [])
          ]}
        />
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Exercise"
        message="Are you sure you want to delete this exercise? This will permanently delete this exercise and its recorded signals."
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteExercise}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
