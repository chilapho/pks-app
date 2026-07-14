import React from 'react';
import './ScriptPanel.css';
interface ScriptPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'privacy' | 'script';
}
export function ScriptPanel({
  variant = 'script',
  className = '',
  children,
  ...props
}: ScriptPanelProps) {
  const baseClasses = 'script-panel';
  const variantClasses = {
    privacy: 'script-panel-privacy',
    script: 'script-panel-script'
  };
  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`.trim()}
      {...props}>
      
      {children}
    </div>);

}