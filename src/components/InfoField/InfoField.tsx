import React from 'react';
import './InfoField.css';

interface InfoFieldProps {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  capitalize?: boolean;
}

export function InfoField({ label, value, mono = false, capitalize = false }: InfoFieldProps) {
  return (
    <div className="info-field-item">
      <span className="info-field-label">{label}</span>
      <span className={`info-field-value ${mono ? 'font-mono' : ''} ${capitalize ? 'capitalize' : ''}`.trim()}>
        {value}
      </span>
    </div>
  );
}
