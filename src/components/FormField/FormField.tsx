import React, {ReactNode} from 'react';
import './FormField.css';
interface FormFieldProps {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  error?: string;
  warning?: string;
}
export function FormField({
  label,
  icon,
  children,
  className = '',
  error,
  warning,
}: FormFieldProps) {
  const hasError = !!error;
  const hasWarning = !error && !!warning;
  return (
    <div className={`form-field ${className}`.trim()}>
      <label className="form-label">{label}</label>
      <div className={`form-control-wrapper${hasError ? ' has-error' : hasWarning ? ' has-warning' : ''}`}>
        {icon && <div className="form-icon">{icon}</div>}
        {children}
      </div>
      {error && <p className="form-error">{error}</p>}
      {!error && warning && <p className="form-warning">{warning}</p>}
    </div>);

}
const controlBaseClasses = 'form-control';
interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasIcon?: boolean;
}
export function TextInput({
  hasIcon,
  className = '',
  ...props
}: TextInputProps) {
  const paddingClass = hasIcon ? 'form-control-icon' : '';
  return (
    <input
      className={`${controlBaseClasses} ${paddingClass} ${className}`.trim()}
      {...props} />);


}
interface SelectInputProps extends
  React.SelectHTMLAttributes<HTMLSelectElement> {
  hasIcon?: boolean;
}
export function SelectInput({
  hasIcon,
  className = '',
  children,
  ...props
}: SelectInputProps) {
  const paddingClass = hasIcon ? 'form-control-icon' : '';
  return (
    <select
      className={`${controlBaseClasses} ${paddingClass} ${className}`.trim()}
      {...props}>
      
      {children}
    </select>);

}