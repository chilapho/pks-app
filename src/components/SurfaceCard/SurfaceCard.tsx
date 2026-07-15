import React from 'react';
import './SurfaceCard.css';
interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: string;
}
export function SurfaceCard({
  padding = 'p-6',
  className = '',
  children,
  ...props
}: SurfaceCardProps) {
  const paddingClass =
    padding === 'p-6' ?
      'surface-card-p-6' :
      padding === 'p-8' ?
        'surface-card-p-8' :
        padding === 'p-12' ?
          'surface-card-p-12' :
          '';
  return (
    <div
      className={`surface-card ${paddingClass} ${className}`.trim()}
      {...props}>

      {children}
    </div>);

}