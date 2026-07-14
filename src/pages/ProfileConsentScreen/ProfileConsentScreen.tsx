import { useState } from 'react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { FormField, TextInput, SelectInput } from '../../components/FormField/FormField.tsx';
import { ScriptPanel } from '../../components/ScriptPanel/ScriptPanel.tsx';
import { Button } from '../../components/Button/Button.tsx';
import type { ExperimentInput } from '../../lib/types.ts';
import './ProfileConsentScreen.css';

interface ProfileConsentScreenProps {
  profile: ExperimentInput;
  setProfile: React.Dispatch<React.SetStateAction<ExperimentInput>>;
  agreed: boolean;
  setAgreed: React.Dispatch<React.SetStateAction<boolean>>;
  onNext: (profile: ExperimentInput) => void;
  backendExperimentId?: string | null;
}

export function ProfileConsentScreen({
  profile,
  setProfile,
  agreed,
  setAgreed,
  onNext,
  backendExperimentId,
}: ProfileConsentScreenProps) {
  const [heightError, setHeightError] = useState('');
  const [weightError, setWeightError] = useState('');

  const validateHeight = (value: number | '' | null | undefined) => {
    if (value === '' || value === null || value === undefined) return '';
    if (value < 50 || value > 250) return 'Height must be between 50 and 250 cm.';
    return '';
  };

  const validateWeight = (value: number | '' | null | undefined) => {
    if (value === '' || value === null || value === undefined) return '';
    if (value < 20 || value > 300) return 'Weight must be between 20 and 300 kg.';
    return '';
  };

  const [patientNumberError, setPatientNumberError] = useState('');
  const [dateOfBirthError, setDateOfBirthError] = useState('');
  const [genderError, setGenderError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [consentError, setConsentError] = useState('');

  const handleNextClick = () => {
    let hasErrors = false;

    if (!profile.patientNumber || profile.patientNumber === 'P-' || profile.patientNumber.trim() === '') {
      setPatientNumberError('Patient Number is required.');
      hasErrors = true;
    } else {
      setPatientNumberError('');
    }

    if (!profile.properties?.dateOfBirth) {
      setDateOfBirthError('Date of birth is required.');
      hasErrors = true;
    } else {
      setDateOfBirthError('');
    }

    if (!profile.properties?.gender) {
      setGenderError('Gender is required.');
      hasErrors = true;
    } else {
      setGenderError('');
    }

    if (profile.height === null || profile.height === undefined) {
      setHeightError('Height is required.');
      hasErrors = true;
    } else {
      const hError = validateHeight(profile.height);
      if (hError) {
        setHeightError(hError);
        hasErrors = true;
      } else {
        setHeightError('');
      }
    }

    if (profile.weight === null || profile.weight === undefined) {
      setWeightError('Weight is required.');
      hasErrors = true;
    } else {
      const wError = validateWeight(profile.weight);
      if (wError) {
        setWeightError(wError);
        hasErrors = true;
      } else {
        setWeightError('');
      }
    }

    if (!profile.properties?.status) {
      setStatusError('Status is required.');
      hasErrors = true;
    } else {
      setStatusError('');
    }

    if (!agreed) {
      setConsentError('Please agree to the Data Privacy terms.');
      hasErrors = true;
    } else {
      setConsentError('');
    }

    if (hasErrors) {
      return;
    }

    onNext(profile);
  };

  return (
    <div className="profile-consent-container">
      <SurfaceCard>
        <h2 className="section-title">Participant Profile</h2>

        <div className="profile-grid">
          <FormField label="Patient Number" error={patientNumberError}>
            <TextInput
              type="text"
              placeholder="PT-12345"
              value={profile.patientNumber || ''}
              onChange={(e) => {
                const val = e.target.value;
                // Never allow the 'P-' prefix to be removed
                if (!val.startsWith('P-')) return;
                // Block non-digits in the suffix
                const suffix = val.slice(2);
                if (!/^\d*$/.test(suffix)) return;
                // Max length of digit part is 5
                if (suffix.length > 5) return;
                setProfile(prev => ({ ...prev, patientNumber: val }));
                setPatientNumberError('');
              }}
            />
          </FormField>
          <FormField label="Date of birth" error={dateOfBirthError}>
            <TextInput
              type="date"
              value={profile.properties?.dateOfBirth || ''}
              onChange={(e) => {
                setProfile(prev => ({
                  ...prev,
                  properties: {
                    ...prev.properties,
                    dateOfBirth: e.target.value
                  }
                }));
                setDateOfBirthError('');
              }}
            />
          </FormField>
          <FormField label="Gender" error={genderError}>
            <SelectInput
              value={profile.properties?.gender || ''}
              onChange={(e) => {
                setProfile(prev => ({
                  ...prev,
                  properties: {
                    ...prev.properties,
                    gender: e.target.value
                  }
                }));
                setGenderError('');
              }}
            >
              <option value="">Select...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not">Prefer not to say</option>
            </SelectInput>
          </FormField>
          <FormField label="Height (cm)" error={heightError}>
            <TextInput
              type="number"
              placeholder="e.g. 175"
              value={profile.height === null || profile.height === undefined ? '' : profile.height}
              onChange={(e) => {
                const val = e.target.value === '' ? null : Number(e.target.value);
                setProfile(prev => ({ ...prev, height: val }));
                setHeightError('');
              }}
              onBlur={() => setHeightError(validateHeight(profile.height))}
            />
          </FormField>
          <FormField label="Weight (kg)" error={weightError}>
            <TextInput
              type="number"
              placeholder="e.g. 70"
              value={profile.weight === null || profile.weight === undefined ? '' : profile.weight}
              onChange={(e) => {
                const val = e.target.value === '' ? null : Number(e.target.value);
                setProfile(prev => ({ ...prev, weight: val }));
                setWeightError('');
              }}
              onBlur={() => setWeightError(validateWeight(profile.weight))}
            />
          </FormField>
          <FormField label="Status" error={statusError}>
            <SelectInput
              value={profile.properties?.status || ''}
              onChange={(e) => {
                setProfile(prev => ({
                  ...prev,
                  properties: {
                    ...prev.properties,
                    status: e.target.value
                  }
                }));
                setStatusError('');
              }}
            >
              <option value="">Select...</option>
              <option value="healthy">Healthy</option>
              <option value="pd">PD</option>
            </SelectInput>
          </FormField>
        </div>
      </SurfaceCard>

      <SurfaceCard className="privacy-section">
        <h2
          className="section-title"
          style={{
            marginBottom: '1rem'
          }}>

          Data Privacy
        </h2>

        <ScriptPanel variant="privacy">
          <p>
            <strong>1. Introduction</strong>
            <br />
            This Data Privacy Agreement outlines how your personal and biometric
            data will be collected, stored, and utilized during this experiment. We
            are committed to ensuring that your privacy is protected and
            respected at all times.
          </p>
          <p>
            <strong>2. Data Collection</strong>
            <br />
            During this experiment, we will collect physiological responses,
            demographic information, and experiment-specific metrics. This data is
            collected solely for the purpose of the current research/evaluation
            protocol.
          </p>
          <p>
            <strong>3. Data Storage and Security</strong>
            <br />
            All collected data will be anonymized where possible and stored on
            secure, encrypted servers. Access to this data is strictly limited
            to authorized personnel only.
          </p>
          <p>
            <strong>4. Your Rights</strong>
            <br />
            You have the right to withdraw your consent at any time during the
            experiment by notifying the administrator or using the 'Abort Experiment'
            function. You may also request access to, or deletion of, your data
            post-experiment.
          </p>
          <p>
            By checking the box below, you acknowledge that you have read,
            understood, and agree to these terms.
          </p>
        </ScriptPanel>

        <div className="privacy-footer" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  setConsentError('');
                }}
                className="checkbox-input" />

              <span className="checkbox-text">
                I Agree to the Data Privacy terms
              </span>
            </label>

            <Button
              onClick={handleNextClick}
              variant="primary"
              size="md">

              {backendExperimentId ? 'Update Experiment' : 'Introduction'}
            </Button>
          </div>
          {consentError && <p className="form-error" style={{ margin: 0 }}>{consentError}</p>}
        </div>
      </SurfaceCard>
    </div>);

}