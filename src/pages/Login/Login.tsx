import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { FormField, TextInput } from '../../components/FormField/FormField.tsx';
import { Button } from '../../components/Button/Button.tsx';
import './Login.css';

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<boolean>;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let hasErrors = false;

    if (!username.trim()) {
      setUsernameError('Username is required.');
      hasErrors = true;
    } else {
      setUsernameError('');
    }

    if (!password) {
      setPasswordError('Password is required.');
      hasErrors = true;
    } else {
      setPasswordError('');
    }

    if (hasErrors) return;

    setIsSubmitting(true);
    setBannerError(null);
    const success = await onLogin(username, password);
    setIsSubmitting(false);

    if (!success) {
      setBannerError('Login failed. Please check your username and password.');
      //setPasswordError('Please check your username and password.');
    }
  };

  return (
    <div className="login-container">
      {bannerError && (
        <div className="login-error-bar">
          <span className="login-error-message">{bannerError}</span>
          <button className="login-error-close" onClick={() => setBannerError(null)}>×</button>
        </div>
      )}
      <SurfaceCard className="login-card">
        <div className="login-header">
          <div className="login-logo-placeholder">
            <span className="login-logo-text">[LOGO]</span>
          </div>
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Please sign in to start a new experiment.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <FormField
            label="Username"
            error={usernameError}
            icon={<User className="h-5 w-5 text-text-muted" />}>

            <TextInput
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (usernameError) setUsernameError('');
              }}
              placeholder="Enter your username"
              hasIcon />

          </FormField>

          <FormField
            label="Password"
            error={passwordError}
            icon={<Lock className="h-5 w-5 text-text-muted" />}>

            <TextInput
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError('');
              }}
              placeholder="Enter your password"
              hasIcon />

          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="none"
            fullWidth
            disabled={isSubmitting}
            className="login-submit-btn">

            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
        </form>
      </SurfaceCard>
    </div>);
}