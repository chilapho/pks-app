import { useState, useRef } from 'react';
import { Route, Switch, Redirect, useLocation } from 'wouter';
import { Login } from './pages/Login/Login.tsx';
import { ProgressBar } from './components/ProgressBar/ProgressBar.tsx';
import { ProfileConsent } from './pages/ProfileConsent/ProfileConsent.tsx';
import type { ExperimentInput, Exercise } from './lib/types.ts';
import { Briefing } from './pages/Briefing/Briefing.tsx';
import { Exercises } from './pages/Exercises/Exercises.tsx';
import { Debriefing } from './pages/Debriefing/Debriefing.tsx';
import { ExperimentList } from './pages/ExperimentList/ExperimentList.tsx';
import { ExperimentDetail } from './pages/ExperimentDetail/ExperimentDetail.tsx';
import { ExerciseDetail } from './pages/ExerciseDetail/ExerciseDetail.tsx';
import { Sidebar } from './components/Sidebar/Sidebar.tsx';
import { API_BASE } from './lib/api.ts';
import { ConfirmModal } from './components/ConfirmModal/ConfirmModal.tsx';
import { ExperimentFooter } from './components/ExperimentFooter/ExperimentFooter.tsx';
import './App.css';

interface UserResponse {
    access_token: string,
    username: string,
}

export function App() {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
        return !!sessionStorage.getItem('access_token');
    });
    const [username, setUsername] = useState<string>(() => {
        return sessionStorage.getItem('username') || '';
    });
    const [location, setLocation] = useLocation();
    const [profile, setProfile] = useState<ExperimentInput>(() => ({
        patientNumber: 'P-',
        height: null,
        weight: null,
        properties: {
            gender: '',
            status: '',
            dateOfBirth: '',
            notes: '',
        }
    }));
    const [agreed, setAgreed] = useState(false);
    const [notes, setNotes] = useState('');
    const [exerciseNumber, setExerciseNumber] = useState(1);
    const [exercises, setExercises] = useState<Exercise[]>([]);

    // Incremented to signal the realtime graph to reset between recordings
    const [graphResetSignal, setGraphResetSignal] = useState(0);

    const [backendExperimentId, setBackendExperimentId] = useState<string | null>(null);
    const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null);
    const [isExperimentSaved, setIsExperimentSaved] = useState(false);
    const [maxStepReached, setMaxStepReached] = useState(1);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingStartedAt, setRecordingStartedAt] = useState<string | null>(null);
    const [recordingEndedAt, setRecordingEndedAt] = useState<string | null>(null);

    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        confirmLabel?: string;
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        confirmLabel: 'Yes, Discard',
        onConfirm: () => { },
    });

    const profileSubmitRef = useRef<(() => void) | null>(null);
    const debriefingSubmitRef = useRef<(() => void) | null>(null);
    const [isSavingDebriefing, setIsSavingDebriefing] = useState(false);

    const handleAbortModal = () => {
        setConfirmModal({
            isOpen: true,
            title: 'Abort Experiment?',
            message: 'Are you sure you want to abort the current experiment? All unsaved data will be lost and you will be returned to the list of experiments.',
            confirmLabel: 'Yes, Abort',
            onConfirm: async () => {
                setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                await handleAbort();
            }
        });
    };

    const resetConditions = () => {
        setProfile({
            patientNumber: 'P-',
            height: null,
            weight: null,
            properties: {
                gender: '',
                status: '',
                dateOfBirth: '',
                notes: '',
            }
        });
        setAgreed(false);
        setNotes('');
        setExerciseNumber(1);
        setExercises([]);
        setBackendExperimentId(null);
        setActiveExerciseId(null);
        setIsExperimentSaved(false);
        setMaxStepReached(1);
        setIsRecording(false);
        setRecordingStartedAt(null);
        setRecordingEndedAt(null);
    };

    const handleLogin = async (username: string, password: string): Promise<boolean> => {
        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ "username": username, "password": password }),
            });

            if (response.ok) {
                const data: UserResponse = await response.json();
                console.log('Login successful:', data);
                if (data.access_token) {
                    sessionStorage.setItem('access_token', data.access_token);
                    sessionStorage.setItem('username', username);
                    setUsername(username);
                    setIsLoggedIn(true);
                    setLocation('/experiments');
                    return true;
                }
            }
            console.error('Login failed');
            return false;
        } catch (error) {
            console.error('An error occurred during login:', error);
            return false;
        }
    };

    const handleProfileSubmit = async (data: ExperimentInput) => {
        setProfile(data);
        setLocation('/briefing');
        setMaxStepReached(prev => Math.max(prev, 2));
        try {
            const body: ExperimentInput = {
                patientNumber: data.patientNumber || null,
                height: data.height || null,
                weight: data.weight || null,
                properties: {
                    gender: data.properties?.gender || '',
                    status: data.properties?.status || '',
                    dateOfBirth: data.properties?.dateOfBirth || '',
                    notes: data.properties?.notes || '',
                    experimentStatus: 'started',
                }
            };
            if (backendExperimentId) {
                await fetch(`${API_BASE}/experiments/${backendExperimentId}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(body),
                });
            } else {
                const response = await fetch(`${API_BASE}/experiments`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(body),
                });
                if (response.ok) {
                    const created = await response.json();
                    setBackendExperimentId(created.id);
                }
            }
        } catch (err) {
            console.error('Failed to save experiment on profile submit:', err);
        }
    };

    const handleStartRecording = async (exProps?: { notes?: string; type?: string }) => {
        const expId = backendExperimentId;
        if (!expId) {
            console.error('No backendExperimentId available to start recording');
            return;
        }

        try {
            const exBody = {
                properties: {
                    exerciseNumber: exerciseNumber.toString(),
                    notes: exProps?.notes || '',
                    type: exProps?.type || 'normal pace',
                }
            };
            const responseEx = await fetch(`${API_BASE}/experiments/${expId}/exercises`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(exBody),
            });
            if (responseEx.ok) {
                const createdEx = await responseEx.json();
                setActiveExerciseId(createdEx.id);
                await fetch(`${API_BASE}/exercises/${createdEx.id}/recording/start`, {
                    method: 'POST',
                });
            }
        } catch (err) {
            console.error('Failed to create and start exercise recording:', err);
        }
    };

    const handleStopRecording = async () => {
        if (!activeExerciseId) return;
        try {
            await fetch(`${API_BASE}/exercises/${activeExerciseId}/recording/stop`, {
                method: 'POST',
            });
        } catch (err) {
            console.error('Failed to stop exercise recording:', err);
        }
    };

    const handleResetRecording = async () => {
        if (!activeExerciseId) return;
        try {
            await fetch(`${API_BASE}/exercises/${activeExerciseId}`, {
                method: 'DELETE',
            });
            setActiveExerciseId(null);
        } catch (err) {
            console.error('Failed to delete exercise on reset:', err);
        }
    };

    const handleSaveExercise = async (exData: Partial<Exercise>) => {
        const newExercise: Exercise = {
            id: activeExerciseId || Math.random().toString(36).substring(7),
            experimentId: backendExperimentId || '',
            createdAt: new Date().toISOString(),
            recordingStatus: 'stopped',
            hasData: true,
            recordingStartedAt: exData.recordingStartedAt || null,
            recordingEndedAt: exData.recordingEndedAt || null,
            properties: {
                exerciseNumber: exerciseNumber.toString(),
                notes: exData.properties?.notes || '',
                type: exData.properties?.type || 'normal pace',
            }
        };
        setExercises((prev) => [...prev, newExercise]);
        setActiveExerciseId(null);
    };

    const handleStartSession = () => {
        setLocation('/session');
        setMaxStepReached(prev => Math.max(prev, 3));
    };

    const handleReset = () => {
        setGraphResetSignal((s) => s + 1);
        handleResetRecording();
    };

    const handleDiscardExperiment = async () => {
        if (backendExperimentId) {
            try {
                await fetch(`${API_BASE}/experiments/${backendExperimentId}`, {
                    method: 'DELETE',
                });
            } catch (err) {
                console.error('Failed to delete experiment on discard:', err);
            }
        }
        resetConditions();
    };

    const handleAbort = async () => {
        if (backendExperimentId) {
            try {
                const body = {
                    properties: {
                        gender: profile.properties?.gender || '',
                        status: profile.properties?.status || '',
                        dateOfBirth: profile.properties?.dateOfBirth || '',
                        notes: profile.properties?.notes || '',
                        experimentStatus: 'aborted',
                    }
                };
                await fetch(`${API_BASE}/experiments/${backendExperimentId}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(body),
                });
            } catch (err) {
                console.error('Failed to abort experiment on backend:', err);
            }
        }
        resetConditions();
        setLocation('/experiments');
    };

    const handleFinish = async () => {
        if (backendExperimentId) {
            try {
                await fetch(`${API_BASE}/experiments/${backendExperimentId}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        properties: {
                            gender: profile.properties?.gender || '',
                            status: profile.properties?.status || '',
                            dateOfBirth: profile.properties?.dateOfBirth || '',
                            notes: profile.properties?.notes || '',
                            experimentStatus: 'completed',
                        }
                    }),
                });
            } catch (err) {
                console.error('Failed to mark experiment completed on backend:', err);
            }
        }
        resetConditions();
        setLocation('/profile');
    };

    const handleLogout = () => {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('username');
        setUsername('');
        setIsLoggedIn(false);
        setLocation('/login');
    };


    // Advance through the exercises
    const handleRecordingNext = () => {
        // Reset the realtime graph for the upcoming recording
        setGraphResetSignal((s) => s + 1);
    };

    const handleStepClick = async (stepNumber: number) => {
        if (stepNumber > maxStepReached) {
            return;
        }
        if (isRecording) {
            setConfirmModal({
                isOpen: true,
                title: 'Stop Recording?',
                message: 'Navigating away will automatically stop your active recording. Are you sure you want to proceed?',
                onConfirm: async () => {
                    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                    setIsRecording(false);
                    setRecordingEndedAt(new Date().toISOString());
                    if (activeExerciseId) {
                        try {
                            await fetch(`${API_BASE}/exercises/${activeExerciseId}/recording/stop`, {
                                method: 'POST',
                            });
                        } catch (err) {
                            console.error('Failed to stop recording on step change:', err);
                        }
                    }
                    const paths = ['/profile', '/briefing', '/session', '/debriefing'];
                    setLocation(paths[stepNumber - 1]);
                }
            });
            return;
        }
        const paths = ['/profile', '/briefing', '/session', '/debriefing'];
        setLocation(paths[stepNumber - 1]);
    };

    const isSessionDirty = () => {
        if (isExperimentSaved) {
            return false;
        }
        if (location !== '/profile') {
            return true;
        }
        const isProfileChanged =
            (profile.patientNumber !== 'P-' && profile.patientNumber !== '') ||
            (profile.properties?.dateOfBirth || '') !== '' ||
            (profile.properties?.gender || '') !== '' ||
            profile.height !== null ||
            profile.weight !== null ||
            (profile.properties?.status || '') !== '' ||
            (profile.properties?.notes || '') !== '';

        return isProfileChanged || agreed || notes !== '' || exerciseNumber > 1;
    };

    const handleNavigateNew = () => {
        if (isRecording) {
            setConfirmModal({
                isOpen: true,
                title: 'Stop & Discard Recording?',
                message: 'Starting a new session will discard the current experiment and stop your active recording. Are you sure you want to proceed?',
                onConfirm: async () => {
                    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                    setIsRecording(false);
                    if (activeExerciseId) {
                        try {
                            await fetch(`${API_BASE}/exercises/${activeExerciseId}/recording/stop`, {
                                method: 'POST',
                            });
                        } catch (err) {
                            console.error('Failed to stop recording:', err);
                        }
                    }
                    handleDiscardExperiment();
                    setLocation('/profile');
                }
            });
            return;
        }
        const isFlowActive = ['/profile', '/briefing', '/session', '/debriefing'].includes(location);
        if (isFlowActive && isSessionDirty()) {
            setConfirmModal({
                isOpen: true,
                title: 'Start New Session?',
                message: 'Are you sure you want to discard all current session data and start a new session?',
                onConfirm: () => {
                    handleDiscardExperiment();
                    setLocation('/profile');
                    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                }
            });
        } else {
            handleDiscardExperiment();
            setLocation('/profile');
        }
    };

    const handleNavigateList = () => {
        if (isRecording) {
            setConfirmModal({
                isOpen: true,
                title: 'Stop & Discard Session?',
                message: 'Navigating to the list will discard the current session and stop your active recording. Are you sure you want to proceed?',
                onConfirm: async () => {
                    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                    setIsRecording(false);
                    if (activeExerciseId) {
                        try {
                            await fetch(`${API_BASE}/exercises/${activeExerciseId}/recording/stop`, {
                                method: 'POST',
                            });
                        } catch (err) {
                            console.error('Failed to stop recording:', err);
                        }
                    }
                    handleDiscardExperiment();
                    setLocation('/experiments');
                }
            });
            return;
        }
        const isFlowActive = ['/profile', '/briefing', '/session', '/debriefing'].includes(location);
        if (isFlowActive && isSessionDirty()) {
            setConfirmModal({
                isOpen: true,
                title: 'Discard Session Data?',
                message: 'Are you sure you want to discard all current session data and view the list?',
                onConfirm: () => {
                    handleDiscardExperiment();
                    setLocation('/experiments');
                    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                }
            });
        } else {
            setLocation('/experiments');
        }
    };

    // Route guards
    if (!isLoggedIn && location !== '/login') {
        return <Redirect to="/login" />;
    }
    if (isLoggedIn && location === '/login') {
        return <Redirect to="/experiments" />;
    }

    if (location === '/login') {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <div className="main-layout-wrapper">
            <Sidebar
                username={username}
                onLogout={handleLogout}
                onNavigateNew={handleNavigateNew}
                onNavigateList={handleNavigateList}
            />

            <div className="content-container">
                <Switch>
                    {/* New session flow steps share the same progress bar container */}
                    <Route path="/profile">
                        <div className="app-container">
                            <ProgressBar currentStep={1} onStepClick={handleStepClick} maxStepReached={maxStepReached} />
                            <main className="app-main">
                                <ProfileConsent
                                    profile={profile}
                                    setProfile={setProfile}
                                    agreed={agreed}
                                    setAgreed={setAgreed}
                                    onNext={handleProfileSubmit}
                                    backendExperimentId={backendExperimentId}
                                    submitRef={profileSubmitRef}
                                />
                            </main>
                            <ExperimentFooter
                                onAbort={handleAbortModal}
                                onNext={() => profileSubmitRef.current?.()}
                                nextLabel={backendExperimentId ? 'Update Profile' : 'Brief Participant'}
                            />
                        </div>
                    </Route>

                    <Route path="/briefing">
                        <div className="app-container">
                            <ProgressBar currentStep={2} onStepClick={handleStepClick} maxStepReached={maxStepReached} />
                            <main className="app-main">
                                <Briefing />
                            </main>
                            <ExperimentFooter
                                onAbort={handleAbortModal}
                                onNext={handleStartSession}
                                nextLabel="Start Experiment"
                            />
                        </div>
                    </Route>

                    <Route path="/session">
                        <div className="app-container">
                            <ProgressBar currentStep={3} onStepClick={handleStepClick} maxStepReached={maxStepReached}>
                                <div className="exercise-header">
                                    <h1 className="exercise-title">Exercise #{exerciseNumber}</h1>
                                </div>
                            </ProgressBar>
                            <main className="app-main">
                                <Exercises
                                    graphResetSignal={graphResetSignal}
                                    onNext={handleRecordingNext}
                                    onReset={handleReset}
                                    notes={notes}
                                    setNotes={setNotes}
                                    exerciseNumber={exerciseNumber}
                                    setExerciseNumber={setExerciseNumber}
                                    onSaveExercise={handleSaveExercise}
                                    onStartRecording={handleStartRecording}
                                    onStopRecording={handleStopRecording}
                                    exercises={exercises}
                                    isRecording={isRecording}
                                    setIsRecording={setIsRecording}
                                    recordingStartedAt={recordingStartedAt}
                                    setRecordingStartedAt={setRecordingStartedAt}
                                    recordingEndedAt={recordingEndedAt}
                                    setRecordingEndedAt={setRecordingEndedAt}
                                    activeExerciseId={activeExerciseId}
                                    backendExperimentId={backendExperimentId}
                                />
                            </main>
                            <ExperimentFooter
                                onAbort={handleAbortModal}
                                onNext={() => {
                                    setLocation('/debriefing');
                                    setMaxStepReached(prev => Math.max(prev, 4));
                                }}
                                nextDisabled={isRecording || (!recordingStartedAt && exercises.length === 0)}
                                nextVariant="secondary"
                                nextLabel="Complete Experiment"
                            />
                        </div>
                    </Route>

                    <Route path="/debriefing">
                        <div className="app-container">
                            <ProgressBar currentStep={4} onStepClick={handleStepClick} maxStepReached={maxStepReached} />
                            <main className="app-main">
                                <Debriefing
                                    onFinish={handleFinish}
                                    onViewExperiments={() => {
                                        resetConditions();
                                        setLocation('/experiments');
                                    }}
                                    profile={profile}
                                    exercises={exercises}
                                    backendExperimentId={backendExperimentId}
                                    onSaveSuccess={() => setIsExperimentSaved(true)}
                                    submitRef={debriefingSubmitRef}
                                    onSavingChange={setIsSavingDebriefing}
                                />
                            </main>
                            {!isExperimentSaved && (
                                <ExperimentFooter
                                    onAbort={handleAbortModal}
                                    onNext={() => debriefingSubmitRef.current?.()}
                                    nextDisabled={isSavingDebriefing}
                                    nextLabel={isSavingDebriefing ? 'Saving...' : 'Done'}
                                />
                            )}
                        </div>
                    </Route>

                    {/* Experiments list */}
                    <Route path="/experiments">
                        <ExperimentList onNewExperiment={handleNavigateNew} />
                    </Route>

                    {/* Experiment detail */}
                    <Route path="/experiments/:experimentId">
                        {(params) => <ExperimentDetail experimentId={params.experimentId} />}
                    </Route>

                    {/* Exercise detail */}
                    <Route path="/experiments/:experimentId/exercises/:exerciseId">
                        {(params) => (
                            <ExerciseDetail
                                experimentId={params.experimentId}
                                exerciseId={params.exerciseId}
                            />
                        )}
                    </Route>

                    {/* Fallback route */}
                    <Route>
                        <Redirect to="/profile" />
                    </Route>
                </Switch>
            </div>

            {/* Navigation Confirmation Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmLabel={confirmModal.confirmLabel || 'Yes, Discard'}
                onConfirm={confirmModal.onConfirm}
                onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}