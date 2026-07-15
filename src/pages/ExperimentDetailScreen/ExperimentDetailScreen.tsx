import { useState } from 'react';
import useSWR from 'swr';
import { useLocation } from 'wouter';
import { ArrowLeft, Download, Activity, Trash2 } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge.tsx';
import { SkeletonLoader } from '../../components/SkeletonLoader/SkeletonLoader.tsx';
import { InfoField } from '../../components/InfoField/InfoField.tsx';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal.tsx';
import { fetcher, API_BASE } from '../../lib/api.ts';
import type { Experiment, Exercise } from '../../lib/types.ts';
import { KebabMenu } from '../../components/KebabMenu/KebabMenu.tsx';
import { ParticipantProfileCard } from '../../components/ParticipantProfileCard/ParticipantProfileCard.tsx';
import './ExperimentDetailScreen.css';

interface ExperimentDetailScreenProps {
  experimentId: string;
}

export function ExperimentDetailScreen({ experimentId }: ExperimentDetailScreenProps) {
  const [, setLocation] = useLocation();

  // SWR: fetch experiment details
  const {
    data: experiment,
    error: expError,
    isLoading: expLoading,
  } = useSWR<Experiment>(
    `${API_BASE}/experiments/${experimentId}`,
    fetcher
  );

  // SWR: fetch exercises for this experiment
  const {
    data: exercises,
    error: exError,
    isLoading: exLoading,
  } = useSWR<Exercise[]>(
    `${API_BASE}/experiments/${experimentId}/exercises`,
    fetcher
  );

  const isLoading = expLoading || exLoading;
  const error = expError?.message ?? exError?.message ?? null;

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleExport = (type: 'experiment' | 'exercise', name: string) => {
    alert(`Exporting ${type} data for: ${name}\nDownload will start shortly...`);
  };

  const handleDeleteExperiment = async () => {
    try {
      const response = await fetch(`${API_BASE}/experiments/${experimentId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setLocation('/experiments');
      } else {
        alert('Failed to delete experiment.');
      }
    } catch (err) {
      console.error(err);
      alert('A network error occurred.');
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
        { variant: 'card' },
      ]} />
    );
  }

  if (error || !experiment) {
    return (
      <div className="experiment-detail-error">
        <ArrowLeft className="back-icon" onClick={() => setLocation('/experiments')} />
        <h2 className="error-title">Experiment Not Found</h2>
        <p className="error-description">{error || 'The experiment could not be loaded.'}</p>
        <Button onClick={() => setLocation('/experiments')} variant="primary">
          Back to list
        </Button>
      </div>
    );
  }

  const patientLabel = experiment.patientNumber || `ID: ${experiment.id.slice(0, 8)}`;
  const dateFormatted = new Date(experiment.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const status = experiment.properties?.aborted ? 'aborted' : 'completed';
  const operator = experiment.properties?.operatorId || 'admin';
  const exerciseList: Exercise[] = exercises ?? [];

  return (
    <div className="experiment-detail-container">
      {/* Top Bar Navigation */}
      <div className="detail-top-nav">
        <button className="back-link-btn" onClick={() => setLocation('/experiments')}>
          <ArrowLeft className="w-5 h-5" />
          Back to list
        </button>
      </div>

      {/* Main Title & Action header */}
      <div className="detail-header-row">
        <h1 className="detail-title">Experiment: {patientLabel}</h1>
        <KebabMenu
          items={[
            {
              label: 'Export experiment',
              icon: <Download className="w-4 h-4" />,
              onClick: () => handleExport('experiment', patientLabel),
            },
            {
              label: 'Delete experiment',
              icon: <Trash2 className="w-4 h-4" />,
              onClick: () => setShowDeleteModal(true),
              variant: 'danger',
            },
          ]}
        />
      </div>

      {/* Experiment Core Metadata card */}
      <SurfaceCard className="metadata-card" padding="p-8">
        <div className="detail-info-grid">
          <InfoField label="Operator ID" value={operator} mono />
          <InfoField label="Date created" value={dateFormatted} />
          <div className="info-item">
            <span className="info-label">Status</span>
            <div>
              <StatusBadge status={status} />
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Participant Profile details card */}
      <ParticipantProfileCard
        experiment={experiment}
        title="Participant Profile"
        titleClassName="detail-section-title"
        className="profile-details-card"
        padding="p-8"
      />

      {/* Notes and Annotations Section */}
      <SurfaceCard className="notes-card" padding="p-8">
        <h2 className="detail-section-title">Notes and Annotations</h2>
        <div className="notes-box">
          <p className="notes-content">
            {experiment.properties?.notes || 'No notes recorded for this experiment.'}
          </p>
        </div>
      </SurfaceCard>

      {/* Exercises Table card */}
      <SurfaceCard className="exercises-card" padding="none">
        <div className="exercises-header-wrapper">
          <h2 className="detail-section-title">
            Exercises ({exerciseList.length})
          </h2>
        </div>

        {exerciseList.length === 0 ? (
          <div className="exercises-empty-state">
            <Activity className="w-8 h-8 text-muted" />
            <p className="empty-text">No exercises recorded for this experiment.</p>
          </div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="exercises-table">
              <thead>
                <tr>
                  <th>Exercise #</th>
                  <th>Start time</th>
                  <th>End time</th>
                  <th>Status</th>
                  <th>Exercise Type</th>
                  <th aria-label="Actions"></th>
                </tr>
              </thead>
              <tbody>
                {exerciseList
                  .sort((a, b) => (Number(a.properties?.exerciseNumber) || 0) - (Number(b.properties?.exerciseNumber) || 0))
                  .map((ex, index) => {
                    const exNum = ex.properties?.exerciseNumber || index + 1;
                    const startTime = ex.recordingStartedAt
                      ? new Date(ex.recordingStartedAt).toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })
                      : '—';
                    const endTime = ex.recordingEndedAt
                      ? new Date(ex.recordingEndedAt).toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })
                      : '—';
                    const exerciseType = ex.properties?.type || ex.properties?.tags || 'normal pace';

                    const displayStatus =
                      ex.recordingStatus === 'stopped'
                        ? ex.hasData
                          ? 'completed'
                          : 'processing'
                        : ex.recordingStatus;

                    return (
                      <tr key={ex.id}>
                        <td className="font-semibold text-primary">
                          <button
                            onClick={() => setLocation(`/experiments/${experimentId}/exercises/${ex.id}`)}
                            className="patient-link-btn"
                          >
                            Exercise {exNum}
                          </button>
                        </td>
                        <td>{startTime}</td>
                        <td>{endTime}</td>
                        <td>
                          <StatusBadge status={displayStatus} />
                        </td>
                        <td className="text-secondary text-sm capitalize">{exerciseType}</td>
                        <td className="action-cell">
                          <div className="exercise-action-buttons">
                            <button
                              onClick={() => handleExport('exercise', `Exercise ${exNum} (${patientLabel})`)}
                              className="text-btn"
                              title="Export exercise data"
                            >
                              Export
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Experiment"
        message="Are you sure you want to delete this experiment? All related exercises and recording data will be lost permanently."
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteExperiment}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
