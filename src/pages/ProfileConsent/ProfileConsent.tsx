import { useState, useEffect } from 'react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { FormField, TextInput } from '../../components/FormField/FormField.tsx';
import { SearchableSelect } from '../../components/SearchableSelect/SearchableSelect.tsx';
import { ScriptPanel } from '../../components/ScriptPanel/ScriptPanel.tsx';
import type { ExperimentInput } from '../../lib/types.ts';
import './ProfileConsent.css';

interface ProfileConsentProps {
  profile: ExperimentInput;
  setProfile: React.Dispatch<React.SetStateAction<ExperimentInput>>;
  agreed: boolean;
  setAgreed: React.Dispatch<React.SetStateAction<boolean>>;
  onNext: (profile: ExperimentInput) => void;
  submitRef?: React.MutableRefObject<(() => void) | null>;
}

export function ProfileConsent({
  profile,
  setProfile,
  agreed,
  setAgreed,
  onNext,
  submitRef,
}: ProfileConsentProps) {
  const [heightWarning, setHeightWarning] = useState('');
  const [weightWarning, setWeightWarning] = useState('');

  const validateHeight = (value: number | '' | null | undefined) => {
    if (value === '' || value === null || value === undefined) return '';
    if (value < 50 || value > 250) return 'Height should be between 50 and 250 cm.';
    return '';
  };

  const validateWeight = (value: number | '' | null | undefined) => {
    if (value === '' || value === null || value === undefined) return '';
    if (value < 20 || value > 300) return 'Weight should be between 20 and 300 kg.';
    return '';
  };

  const validateDateOfBirth = (dobString: string | undefined | null) => {
    if (!dobString || dobString.trim() === '') return '';
    const dob = new Date(dobString);
    if (isNaN(dob.getTime())) return 'Please enter a valid date of birth.';
    const now = new Date();
    if (dob > now) return 'Date of birth cannot be in the future.';

    const diff = now.getTime() - dob.getTime();
    const ageDate = new Date(diff);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);

    if (age > 120) return 'Age should be 120 years or less.';
    return '';
  };

  const [patientNumberError, setPatientNumberError] = useState('');
  const [dateOfBirthWarning, setDateOfBirthWarning] = useState('');
  const [genderWarning, setGenderWarning] = useState('');
  const [statusWarning, setStatusWarning] = useState('');
  const [consentError, setConsentError] = useState('');

  const handleNextClick = () => {
    let hasErrors = false;

    if (!profile.patientNumber || profile.patientNumber === 'P-' || profile.patientNumber.trim() === '') {
      setPatientNumberError('Patient Number is required.');
      hasErrors = true;
    } else {
      setPatientNumberError('');
    }

    const dobErr = validateDateOfBirth(profile.properties?.dateOfBirth);
    if (!profile.properties?.dateOfBirth) {
      setDateOfBirthWarning('Warning: Date of birth is missing.');
    } else if (dobErr) {
      setDateOfBirthWarning(dobErr);
    } else {
      setDateOfBirthWarning('');
    }

    if (!profile.properties?.gender) {
      setGenderWarning('Warning: Gender is missing.');
    } else {
      setGenderWarning('');
    }

    if (profile.height === null || profile.height === undefined) {
      setHeightWarning('Warning: Height is missing.');
    } else {
      const hWarning = validateHeight(profile.height);
      setHeightWarning(hWarning);
    }

    if (profile.weight === null || profile.weight === undefined) {
      setWeightWarning('Warning: Weight is missing.');
    } else {
      const wWarning = validateWeight(profile.weight);
      setWeightWarning(wWarning);
    }

    if (!profile.properties?.status) {
      setStatusWarning('Warning: Status is missing.');
    } else {
      setStatusWarning('');
    }

    // Only Patient Number and Data Privacy consent checkbox are strictly required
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

  useEffect(() => {
    if (submitRef) {
      submitRef.current = handleNextClick;
    }
    return () => {
      if (submitRef) submitRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitRef]);

  return (
    <div className="profile-consent-container">
      <SurfaceCard>
        <h2 className="section-title">Participant Profile</h2>

        <div className="profile-grid">
          <FormField label="Patient Number * (5 digits maximum, e.g. P-12345)" error={patientNumberError}>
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
              onBlur={() => {
                if (!profile.patientNumber || profile.patientNumber === 'P-' || profile.patientNumber.trim() === '') {
                  setPatientNumberError('Patient Number is required.');
                } else {
                  setPatientNumberError('');
                }
              }}
            />
          </FormField>
          <FormField label="Date of birth" warning={dateOfBirthWarning}>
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
                setDateOfBirthWarning('');
              }}
              onBlur={() => {
                const dobErr = validateDateOfBirth(profile.properties?.dateOfBirth);
                if (!profile.properties?.dateOfBirth) {
                  setDateOfBirthWarning('Warning: Date of birth is missing.');
                } else if (dobErr) {
                  setDateOfBirthWarning(dobErr);
                } else {
                  setDateOfBirthWarning('');
                }
              }}
            />
          </FormField>
          <FormField label="Gender" warning={genderWarning}>
            <SearchableSelect
              value={profile.properties?.gender || ''}
              onChange={(val) => {
                setProfile(prev => ({
                  ...prev,
                  properties: {
                    ...prev.properties,
                    gender: val
                  }
                }));
                setGenderWarning('');
              }}
              onBlur={() => {
                if (!profile.properties?.gender) {
                  setGenderWarning('Warning: Gender is missing.');
                } else {
                  setGenderWarning('');
                }
              }}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'other', label: 'Other' },
                { value: 'prefer-not', label: 'Prefer not to say' },
              ]}
              placeholder="Select or search gender..."
            />
          </FormField>
          <FormField label="Height (cm)" warning={heightWarning}>
            <TextInput
              type="number"
              placeholder="e.g. 175"
              value={profile.height === null || profile.height === undefined ? '' : profile.height}
              onChange={(e) => {
                const val = e.target.value === '' ? null : Number(e.target.value);
                setProfile(prev => ({ ...prev, height: val }));
                setHeightWarning('');
              }}
              onBlur={() => {
                if (profile.height === null || profile.height === undefined) {
                  setHeightWarning('Warning: Height is missing.');
                } else {
                  setHeightWarning(validateHeight(profile.height));
                }
              }}
            />
          </FormField>
          <FormField label="Weight (kg)" warning={weightWarning}>
            <TextInput
              type="number"
              placeholder="e.g. 70"
              value={profile.weight === null || profile.weight === undefined ? '' : profile.weight}
              onChange={(e) => {
                const val = e.target.value === '' ? null : Number(e.target.value);
                setProfile(prev => ({ ...prev, weight: val }));
                setWeightWarning('');
              }}
              onBlur={() => {
                if (profile.weight === null || profile.weight === undefined) {
                  setWeightWarning('Warning: Weight is missing.');
                } else {
                  setWeightWarning(validateWeight(profile.weight));
                }
              }}
            />
          </FormField>
          <FormField label="Status" warning={statusWarning}>
            <SearchableSelect
              value={profile.properties?.status || ''}
              onChange={(val) => {
                setProfile(prev => ({
                  ...prev,
                  properties: {
                    ...prev.properties,
                    status: val
                  }
                }));
                setStatusWarning('');
              }}
              onBlur={() => {
                if (!profile.properties?.status) {
                  setStatusWarning('Warning: Status is missing.');
                } else {
                  setStatusWarning('');
                }
              }}
              options={[
                { value: 'healthy', label: 'Healthy' },
                { value: 'pd', label: 'PD' },
              ]}
              placeholder="Select or search status..."
            />
          </FormField>
        </div>
        <div className="notes-textarea-wrapper">
          <FormField label="Notes and annotations">
            <textarea
              className="notes-textarea"
              placeholder="Add any initial comments, setup notes, or participant observations here..."
              value={profile.properties?.notes || ''}
              onChange={(e) => {
                setProfile(prev => ({
                  ...prev,
                  properties: {
                    ...prev.properties,
                    notes: e.target.value
                  }
                }));
              }}
            />
          </FormField>
        </div>
      </SurfaceCard>

      <SurfaceCard className="privacy-section">
        <h2 className="section-title">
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
            <strong>By checking the box below, you acknowledge that you have read,
              understood, and agree to these terms.</strong>
          </p>
        </ScriptPanel>

        <div className="privacy-footer">
          <div className="privacy-footer-row">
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
          </div>
          {consentError && <p className="form-error privacy-consent-error">{consentError}</p>}
        </div>
      </SurfaceCard>
    </div>);

}