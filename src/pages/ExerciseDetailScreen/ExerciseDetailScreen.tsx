import { useState } from 'react';
import useSWR from 'swr';
import { useLocation } from 'wouter';
import { ArrowLeft, Download, Tag } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { SkeletonLoader } from '../../components/SkeletonLoader/SkeletonLoader.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { InfoField } from '../../components/InfoField/InfoField.tsx';
import { fetcher, API_BASE } from '../../lib/api.ts';
import type { Experiment, Exercise, ExerciseData } from '../../lib/types.ts';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Brush
} from 'recharts';
import './ExerciseDetailScreen.css';

const CHART_MARGIN = { top: 10, right: 15, left: 0, bottom: 0 };

interface ExerciseDetailScreenProps {
  experimentId: string;
  exerciseId: string;
}

export function ExerciseDetailScreen({ experimentId, exerciseId }: ExerciseDetailScreenProps) {
  const [, setLocation] = useLocation();
  const [isExporting, setIsExporting] = useState(false);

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
  const exerciseIndex = exercises ? exercises.findIndex((e) => e.id === exerciseId) : -1;
  const exerciseNumber = exerciseIndex !== -1 ? exerciseIndex + 1 : '—';

  const handleExport = () => {
    setIsExporting(true);
    alert(`Exporting processed signal data for Exercise ${exerciseNumber}.\nDownload will start shortly...`);
    setTimeout(() => setIsExporting(false), 1000);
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

  // Pre-process recharts data points:
  // 1. Volume (Sound Pressure)
  const soundPressureValues = signalData.soundPressure?.values || [];
  const volumeChartData = soundPressureValues.map((v, i) => ({
    index: i,
    volume: parseFloat(v.toFixed(2)),
  }));

  // 2. Mouth Opening (Vertical vs Horizontal)
  const mouthOpeningValues = signalData.mouthOpening?.values || [];
  const mouthChartData = mouthOpeningValues.map(([vertical, horizontal], i) => ({
    index: i,
    vertical: parseFloat(vertical.toFixed(3)),
    horizontal: parseFloat(horizontal.toFixed(3)),
  }));



  // 4. Foot Speed
  const speedValues = signalData.footSpeed?.values || [];
  const speedChartData = speedValues.map((speed, i) => ({
    index: i,
    speed: parseFloat(speed.toFixed(2)),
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
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Experiment</span>
        </button>
      </div>

      {/* Header Info Section */}
      <div className="detail-header-card">
        <div className="header-info-left">
          <div className="experiment-badge">Experiment ID: {experiment.patientNumber || experimentId.slice(0, 8)}</div>
          <h1 className="detail-title">Exercise: {exerciseNumber}</h1>
          <div className="tags-container">
            <Tag className="w-4 h-4 text-muted" />
            <span className="tags-label">Exercise Type:</span>
            <span className="tags-value capitalize">{exerciseType}</span>
          </div>
        </div>
        <div className="header-actions">
          <Button onClick={handleExport} disabled={isExporting} variant="primary" className="export-btn">
            <Download className="w-4.5 h-4.5" />
            Export Exercise
          </Button>
        </div>
      </div>

      {/* Candidate Profile Section */}
      <SurfaceCard className="profile-card" padding="p-6">
        <h2 className="section-title">Candidate Profile</h2>
        <div className="profile-grid">
          <InfoField
            label="Date of Birth"
            value={
              experiment.properties?.dateOfBirth
                ? new Date(experiment.properties.dateOfBirth).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
                : '—'
            }
          />
          <InfoField label="Gender" value={experiment.properties?.gender || '—'} capitalize />
          <InfoField
            label="Height"
            value={experiment.height ? `${experiment.height} cm` : '—'}
          />
          <InfoField label="Status" value={experiment.properties?.status || '—'} capitalize />
        </div>
      </SurfaceCard>

      {/* Notes & Annotations Section */}
      <SurfaceCard className="notes-card" padding="p-6">
        <h2 className="section-title">Notes and Annotations</h2>
        <div className="notes-box">
          <p className="notes-content">
            {currentExercise.properties?.notes || 'No notes recorded for this exercise.'}
          </p>
        </div>
      </SurfaceCard>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Chart 1: Mouth Opening */}
        <SurfaceCard className="chart-wrapper-card" padding="p-6">
          <h3 className="chart-title">Mouth Opening</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart syncId="exercise-detail-sync" data={mouthChartData} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
                <XAxis dataKey="index" stroke="#9B9590" fontSize={11} tickLine={false} />
                <YAxis stroke="#9B9590" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend verticalAlign="top" height={36} />
                <Line type="monotone" dataKey="vertical" stroke="#8fa482" strokeWidth={2} dot={false} name="Vertical" />
                <Line type="monotone" dataKey="horizontal" stroke="#6b4a22" strokeWidth={2} dot={false} name="Horizontal" />
                {signalData.aggregates?.averages?.mouthOpeningVertical !== undefined && (
                  <ReferenceLine y={signalData.aggregates.averages.mouthOpeningVertical} stroke="#8fa482" strokeDasharray="3 3" label={{ value: 'Avg Vert', position: 'insideTopLeft', fill: '#8fa482' }} />
                )}
                {signalData.aggregates?.averages?.mouthOpeningHorizontal !== undefined && (
                  <ReferenceLine y={signalData.aggregates.averages.mouthOpeningHorizontal} stroke="#6b4a22" strokeDasharray="3 3" label={{ value: 'Avg Horiz', position: 'insideBottomLeft', fill: '#6b4a22' }} />
                )}
                <Brush dataKey="index" height={20} stroke="#8fa482" fill="#F5EFE6" startIndex={0} endIndex={Math.min(mouthChartData.length - 1, 20)} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>

        {/* Chart 2: Volume */}
        <SurfaceCard className="chart-wrapper-card" padding="p-6">
          <h3 className="chart-title">Volume (Sound Pressure)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart syncId="exercise-detail-sync" data={volumeChartData} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
                <XAxis dataKey="index" stroke="#9B9590" fontSize={11} tickLine={false} />
                <YAxis stroke="#9B9590" fontSize={11} tickLine={false} unit={` ${signalData.soundPressure?.unit || 'dB'}`} />
                <Tooltip />
                <Line type="monotone" dataKey="volume" stroke="#8fa482" strokeWidth={2} dot={false} name="Volume" />
                {signalData.aggregates?.averages?.soundPressure !== undefined && (
                  <ReferenceLine y={signalData.aggregates.averages.soundPressure} stroke="#6b4a22" strokeDasharray="3 3" label={{ value: 'Avg', position: 'insideTopLeft', fill: '#6b4a22' }} />
                )}
                {signalData.aggregates?.medians?.soundPressure !== undefined && (
                  <ReferenceLine y={signalData.aggregates.medians.soundPressure} stroke="#8fa482" strokeDasharray="3 3" label={{ value: 'Med', position: 'insideBottomLeft', fill: '#8fa482' }} />
                )}
                <Brush dataKey="index" height={20} stroke="#8fa482" fill="#F5EFE6" startIndex={0} endIndex={Math.min(volumeChartData.length - 1, 20)} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>

        {/* Chart 3: Foot Speed */}
        <SurfaceCard className="chart-wrapper-card" padding="p-6">
          <h3 className="chart-title">Foot Speed</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart syncId="exercise-detail-sync" data={speedChartData} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
                <XAxis dataKey="index" stroke="#9B9590" fontSize={11} tickLine={false} />
                <YAxis stroke="#9B9590" fontSize={11} tickLine={false} unit={` ${signalData.footSpeed?.unit || 'cm/s'}`} />
                <Tooltip />
                <Line type="monotone" dataKey="speed" stroke="#8fa482" strokeWidth={2} dot={false} name="Speed" />
                {signalData.aggregates?.averages?.footSpeed !== undefined && (
                  <ReferenceLine y={signalData.aggregates.averages.footSpeed} stroke="#8fa482" strokeDasharray="3 3" label={{ value: 'Avg Speed', position: 'insideTopLeft', fill: '#8fa482' }} />
                )}
                <Brush dataKey="index" height={20} stroke="#8fa482" fill="#F5EFE6" startIndex={0} endIndex={Math.min(speedChartData.length - 1, 20)} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
