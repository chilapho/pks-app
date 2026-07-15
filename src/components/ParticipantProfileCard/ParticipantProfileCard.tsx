import { SurfaceCard } from '../SurfaceCard/SurfaceCard.tsx';
import { InfoField } from '../InfoField/InfoField.tsx';
import { StatusBadge } from '../StatusBadge/StatusBadge.tsx';

interface ParticipantProfileCardProps {
  experiment: {
    age?: number | null;
    height?: number | null;
    weight?: number | null;
    properties?: {
      dateOfBirth?: string;
      gender?: string;
      status?: string;
    };
  };
  className?: string;
  padding?: string;
  title?: string;
  titleClassName?: string;
}

export function ParticipantProfileCard({
  experiment,
  className = '',
  padding = 'p-6',
  title = 'Participant Profile',
  titleClassName = 'section-title',
}: ParticipantProfileCardProps) {
  const ageValue = (() => {
    if (experiment.properties?.dateOfBirth) {
      const dob = new Date(experiment.properties.dateOfBirth);
      if (!isNaN(dob.getTime())) {
        const diff = Date.now() - dob.getTime();
        const ageDate = new Date(diff);
        const calculatedAge = Math.abs(ageDate.getUTCFullYear() - 1970);
        return `${calculatedAge} years`;
      }
    }
    return experiment.age !== null && experiment.age !== undefined ? `${experiment.age} years` : '—';
  })();

  const heightWeightValue = (() => {
    if (experiment.height || experiment.weight) {
      return `${experiment.height ? `${experiment.height} cm` : '—'} / ${experiment.weight ? `${experiment.weight} kg` : '—'}`;
    }
    return '—';
  })();

  return (
    <SurfaceCard className={className} padding={padding}>
      <h2 className={titleClassName}>{title}</h2>
      <div className="profile-grid">
        <InfoField label="Age" value={ageValue} />
        <InfoField label="Gender" value={experiment.properties?.gender || '—'} capitalize />
        <InfoField label="Height / Weight" value={heightWeightValue} />
        <InfoField
          label="Status"
          value={
            experiment.properties?.status ? (
              <StatusBadge status={experiment.properties.status} />
            ) : (
              '—'
            )
          }
        />
      </div>
    </SurfaceCard>
  );
}
