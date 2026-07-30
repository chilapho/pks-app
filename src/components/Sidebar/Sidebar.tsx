import { useLocation } from 'wouter';
import './Sidebar.css';

interface SidebarProps {
    username?: string;
    onLogout: () => void;
    onNavigateNew: () => void;
    onNavigateList: () => void;
}

export function Sidebar({ username, onLogout, onNavigateNew, onNavigateList }: SidebarProps) {
    const [location] = useLocation();

    const isNewActive = ['/profile', '/briefing', '/session', '/debriefing'].includes(location);
    const isListActive = location.startsWith('/experiments');

    return (
        <aside className="sidebar-container">
            <div className="sidebar-header">PKS Experiment Portal</div>
            <nav className="sidebar-nav">
                <button
                    className={`sidebar-nav-item ${isNewActive ? 'active' : ''}`}
                    onClick={onNavigateNew}
                >
                    New
                </button>
                <button
                    className={`sidebar-nav-item ${isListActive ? 'active' : ''}`}
                    onClick={onNavigateList}
                >
                    List
                </button>
                <button className="sidebar-nav-item" disabled>
                    Report
                </button>
                <button className="sidebar-nav-item" disabled>
                    Export
                </button>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <span className="user-label">Signed in as</span>
                    <span className="user-name">{username || 'Guest'}</span>
                </div>
                <button className="sidebar-logout" onClick={onLogout}>
                    Logout
                </button>
            </div>
        </aside>
    );
}
