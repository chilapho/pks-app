import { useState, useRef, useEffect } from 'react';
import { LogOut, ChevronDown, Activity } from 'lucide-react';
import { ProgressBar } from '../ProgressBar/ProgressBar.tsx';
import './Header.css';

interface HeaderProps {
  username?: string;
  onLogout: () => void;
  onNavigateHome: () => void;
  showProgressBar?: boolean;
  currentStep?: number;
  maxStepReached?: number;
  onStepClick?: (step: number) => void;
}

export function Header({
  username = 'Guest',
  onLogout,
  onNavigateHome,
  showProgressBar = false,
  currentStep = 1,
  maxStepReached = 1,
  onStepClick,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const userInitial = (username || 'G').charAt(0).toUpperCase();

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          className="header-logo-btn"
          onClick={onNavigateHome}
          title={showProgressBar ? "Experiment in progress — click to return to experiments list" : "Go to Experiments List"}
        >
          <Activity className="header-logo-icon" />
          <span className="header-app-name">PKS Portal</span>
          {showProgressBar && (
            <span className="header-active-badge">
              Active Session
            </span>
          )}
        </button>
      </div>

      <div className="header-center">
        {showProgressBar && (
          <ProgressBar
            currentStep={currentStep}
            onStepClick={onStepClick}
            maxStepReached={maxStepReached}
          />
        )}
      </div>

      <div className="header-right">
        <div className="header-user-menu" ref={dropdownRef}>
          <button
            className={`header-user-btn ${dropdownOpen ? 'active' : ''}`}
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-label="User menu"
          >
            <div className="header-avatar">{userInitial}</div>
            <span>{username}</span>
            <ChevronDown className="header-user-chevron" />
          </button>

          {dropdownOpen && (
            <div className="header-dropdown">
              <div className="dropdown-user-info">
                <span className="dropdown-user-label">Signed in as</span>
                <div className="dropdown-user-name">{username}</div>
              </div>
              <button
                className="dropdown-logout-btn"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
              >
                <LogOut className="header-logout-icon" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
