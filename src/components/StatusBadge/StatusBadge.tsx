import './StatusBadge.css';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const normalized = status.toLowerCase().replace(/\s+/g, '-');
  return (
    <span className={`status-badge badge-${normalized} ${className}`.trim()}>
      {status}
    </span>
  );
}
