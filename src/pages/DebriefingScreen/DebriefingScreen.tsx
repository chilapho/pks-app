import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { ScriptPanel } from '../../components/ScriptPanel/ScriptPanel.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { API_BASE } from '../../lib/api.ts';
import type { ExperimentInput, Exercise } from '../../lib/types.ts';
import './DebriefingScreen.css';

interface DebriefingScreenProps {
  onFinish: () => void;
  profile: ExperimentInput | null;
  exercises: Exercise[];
  backendExperimentId?: string | null;
  onSaveSuccess?: () => void;
}

export function DebriefingScreen({ onFinish, profile, exercises, backendExperimentId, onSaveSuccess }: DebriefingScreenProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      if (backendExperimentId) {
        setIsSaved(true);
        if (onSaveSuccess) onSaveSuccess();
        return;
      }
      let age: number | null = null;
      if (profile?.properties?.dateOfBirth) {
        const dob = new Date(profile.properties.dateOfBirth);
        const diff = Date.now() - dob.getTime();
        const ageDate = new Date(diff);
        age = Math.abs(ageDate.getUTCFullYear() - 1970);
      }

      const body: ExperimentInput = {
        patientNumber: profile?.patientNumber || null,
        height: profile?.height || null,
        age: age,
        weight: profile?.weight || null,
        properties: {
          gender: profile?.properties?.gender || '',
          status: profile?.properties?.status || '',
          dateOfBirth: profile?.properties?.dateOfBirth || '',
        }
      };

      const response = await fetch(`${API_BASE}/experiments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const createdExperiment = await response.json();
        // Save all exercises for this experiment
        for (const ex of exercises) {
          const exBody = {
            properties: {
              ...ex.properties,
            }
          };
          const responseEx = await fetch(`${API_BASE}/experiments/${createdExperiment.id}/exercises`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(exBody),
          });
          if (responseEx.ok) {
            const createdEx = await responseEx.json();
            // Trigger start and stop recording on backend so it generates simulated signals
            await fetch(`${API_BASE}/exercises/${createdEx.id}/recording/start`, {
              method: 'POST',
            });
            await fetch(`${API_BASE}/exercises/${createdEx.id}/recording/stop`, {
              method: 'POST',
            });
          }
        }
        setIsSaved(true);
        if (onSaveSuccess) onSaveSuccess();
      } else {
        const errData = await response.json().catch(() => ({}));
        setSaveError(errData.message || 'Failed to save session on backend.');
      }
    } catch (err) {
      console.error(err);
      setSaveError('A network error occurred connecting to the backend.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isSaved) {
    return (
      <div className="debriefing-success-container">
        <SurfaceCard
          padding="p-12"
          className="flex flex-col items-center text-center">

          <div className="debriefing-success-icon-wrapper">
            <CheckCircle className="debriefing-success-icon" />
          </div>
          <h2 className="debriefing-success-title">
            Experiment Saved Successfully
          </h2>
          <p className="debriefing-success-text">
            All data has been securely stored. The participant has completed the
            process and is clear to leave.
          </p>
          <Button onClick={onFinish} variant="primary" size="lg">
            Start New Experiment
          </Button>
        </SurfaceCard>
      </div>);
  }

  return (
    <div className="debriefing-screen-container">
      <SurfaceCard className="debriefing-card">
        <h2 className="debriefing-title">Debriefing Script</h2>

        <ScriptPanel variant="script">
          <p>
            This concludes the data collection portion of our experiment. Thank you
            very much for your participation and cooperation.
          </p>
          <p>
            The data we collected today will be processed and analyzed as part
            of our ongoing evaluation. As a reminder, all your information is
            kept strictly confidential and will only be used for the purposes
            outlined in the privacy agreement you signed earlier.
          </p>
          <p>
            If you have any questions about the experiment, or if you would like to
            request access to your data in the future, please contact the
            administration office.
          </p>
          <p>You are now free to go. Have a wonderful rest of your day.</p>
        </ScriptPanel>

        <div className="debriefing-footer" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-end' }}>
          {saveError && (
            <div style={{ color: 'var(--color-brown)', fontWeight: 500, fontSize: '0.875rem' }}>
              {saveError}
            </div>
          )}
          <Button onClick={handleSave} disabled={isSaving} variant="primary" size="lg">
            {isSaving ? 'Saving...' : 'Save Experiment'}
          </Button>
        </div>
      </SurfaceCard>
    </div>);
}