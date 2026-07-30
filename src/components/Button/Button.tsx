import React from 'react';
import './Button.css';
type ButtonVariant =
  'primary' |
  'secondary' |
  'soft' |
  'outline' |
  'ghost' |
  'neutral' |
  'destructive' |
  'warning' |
  'destructive-ghost';
type ButtonSize = 'md' | 'lg' | 'none';
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const baseClasses = 'btn';
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    soft: 'btn-soft',
    outline: 'btn-outline',
    ghost: 'btn-ghost',
    neutral: 'btn-neutral',
    destructive: 'btn-destructive',
    'destructive-ghost': 'btn-destructive-ghost',
    warning: 'btn-warning'
  };
  const sizeClasses = {
    md: 'btn-md',
    lg: 'btn-lg',
    none: 'btn-none'
  };
  const widthClass = fullWidth ? 'btn-full' : '';
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`.trim()}
      {...props}>

      {children}
    </button>);

}