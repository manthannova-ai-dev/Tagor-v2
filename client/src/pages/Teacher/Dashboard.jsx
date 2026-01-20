import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

import QRCode from 'react-qr-code';

const TeacherDashboard = () => {
    const [sessionData, setSessionData] = useState({
        session_type: 'lecture',
        topic: '',
        radius_meters: 5000,
        device_id: 'ROOM-101'
    });
    const [activeSession, setActiveSession] = useState(null);
    const [attendees, setAttendees] = useState([]);
    const [error, setError] = useState('');
    const [history, setHistory] = useState([]);
    const [isReviewing, setIsReviewing] = useState(false);
    const [reviewAttendees, setReviewAttendees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, [activeSession]);

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            console.log("Fetching history with token:", token ? "Present" : "Missing");
            
            const res = await fetch(`${API_BASE_URL}/api/attendance/teacher/history`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 401 || res.status === 403) {
                console.warn("Unauthorized access, redirecting to login");
                localStorage.clear();
                window.location.href = '/#/login';
                return;
            }

            if (res.ok) {
                const data = await res.json();
                setHistory(data);
            } else {
                console.error("Failed to fetch history:", res.status, res.statusText);
                setError(`Failed to load history: ${res.statusText}`);
            }
        } catch (err) {
            console.error("Failed to fetch history", err);
            setError("Network error: Could not connect to server");
        } finally {
            setIsLoading(false);
        }
    };


    // Check for existing active session on mount
    useEffect(() => {
        const checkActiveSession = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_BASE_URL}/api/attendance/session/active`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data) setActiveSession(data);
                }
            } catch (err) {
                console.error("Failed to restore session", err);
            }
        };
        checkActiveSession();
    }, []);

    // Poll for attendance updates
    React.useEffect(() => {
        let interval;
        if (activeSession) {
            fetchAttendanceList(); // Initial fetch
            interval = setInterval(fetchAttendanceList, 5000); // Poll every 5s
        } else {
            setAttendees([]);
        }
        return () => clearInterval(interval);
    }, [activeSession]);

    const fetchAttendanceList = async () => {
        if (!activeSession) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/attendance/session/${activeSession.id}/records`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setAttendees(data);
        } catch (err) {
            console.error("Failed to fetch attendees", err);
        }
    };

    const handleExportCSV = () => {
        if (attendees.length === 0) {
            alert("No data to export");
            return;
        }

        const headers = "Name,Roll No,Status,Time\n";
        const rows = attendees.map(record =>
            `${record.Student?.name || 'Unknown'},${record.Student?.roll_no || 'N/A'},${record.status},${new Date(record.scan_timestamp).toLocaleString()}`
        ).join("\n");

        const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `attendance_${activeSession.topic}_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };



    const handleCreateSession = async (e) => {
        e.preventDefault();
        setError('');

        if (!navigator.geolocation) {
            setError('Geolocation not supported');
            return;
        }

        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;

            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_BASE_URL}/api/attendance/session`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ...sessionData,
                        location_lat: latitude,
                        location_lng: longitude
                    })
                });

                if (res.status === 401 || res.status === 403) {
                    localStorage.clear();
                    window.location.href = '/#/login';
                    return;
                }

                const data = await res.json();
                if (!res.ok) throw new Error(data.message || 'Failed to create session');

                setActiveSession(data);
            } catch (err) {
                setError(err.message);
            }
        }, (err) => {
            setError('Location access denied. Please enable location.');
        });
    };

    const handleEndSession = async () => {
        if (!activeSession) return;
        // Instead of ending immediately, enter review mode
        setReviewAttendees(attendees.map(a => ({ ...a, status: a.status || 'present' })));
        setIsReviewing(true);
    };

    const handleConfirmEndSession = async () => {
        try {
            const token = localStorage.getItem('token');
            console.log("Confirming End Session...");

            // 1. Bulk Update Attendance
            if (reviewAttendees.length > 0) {
                const updates = reviewAttendees.map(r => ({ id: r.id, status: r.status }));
                console.log("Sending updates:", updates);
                
                const updateRes = await fetch(`${API_BASE_URL}/api/attendance/bulk-update`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}` 
                    },
                    body: JSON.stringify({ updates })
                });
                
                if (!updateRes.ok) {
                    const errData = await updateRes.json();
                    throw new Error('Failed to update attendance: ' + (errData.message || updateRes.statusText));
                }
            }

            // 2. End Session
            console.log("Ending Session ID:", activeSession.id);
            const res = await fetch(`${API_BASE_URL}/api/attendance/session/${activeSession.id}/end`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (!res.ok) {
                const errData = await res.json();
                throw new Error('Failed to end session: ' + (errData.message || res.statusText));
            }
            
            setActiveSession(null);
            setIsReviewing(false);
            setAttendees([]);
            alert('Session Ended & Attendance Saved Successfully');
        } catch (err) {
            console.error("End Session Error:", err);
            alert("Error: " + err.message);
            setError(err.message);
        }
    };

    const toggleAttendanceStatus = (id) => {
        setReviewAttendees(prev => prev.map(record => {
            if (record.id === id) {
                return { ...record, status: record.status === 'present' ? 'absent' : 'present' };
            }
            return record;
        }));
    };

    const handleExportSession = async (sessionId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/attendance/export/session/${sessionId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (!response.ok) throw new Error('Export failed');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Attendance_${sessionId}_${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err) {
            console.error('Export error:', err);
            alert('Failed to export: ' + err.message);
        }
    };

    const handleExportAllSessions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/attendance/export/all-sessions`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (!response.ok) throw new Error('Export failed');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `All_Sessions_${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err) {
            console.error('Export error:', err);
            alert('Failed to export: ' + err.message);
        }
    };

    return (
        <div style={{
            padding: '2rem',
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center'
        }}>
            {isLoading && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                    <h2>Loading...</h2>
                </div>
            )}
            {/* Review Modal */}
            {isReviewing && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', zIndex: 1000,
                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <div className="glass-panel" style={{ width: '90%', maxWidth: '800px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <h3>Review Attendance: {activeSession?.topic}</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Please verify attendance before finalizing.</p>
                        </div>
                        
                        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem' }}>Roll No</th>
                                        <th style={{ padding: '1rem' }}>Name</th>
                                        <th style={{ padding: '1rem' }}>Time</th>
                                        <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reviewAttendees.map(record => (
                                        <tr key={record.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '1rem' }}>{record.Student?.roll_no}</td>
                                            <td style={{ padding: '1rem' }}>{record.Student?.name}</td>
                                            <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(record.scan_timestamp).toLocaleTimeString()}</td>
                                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                <button 
                                                    onClick={() => toggleAttendanceStatus(record.id)}
                                                    style={{
                                                        padding: '0.5rem 1rem',
                                                        borderRadius: '20px',
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        fontWeight: 'bold',
                                                        background: record.status === 'present' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(248, 113, 113, 0.2)',
                                                        color: record.status === 'present' ? '#34d399' : '#f87171',
                                                        minWidth: '100px'
                                                    }}
                                                >
                                                    {record.status.toUpperCase()}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button 
                                onClick={() => setIsReviewing(false)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleConfirmEndSession}
                                className="btn-primary"
                            >
                                Confirm & Upload
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ width: '100%', maxWidth: '1200px' }}>
                <nav className="glass-panel" style={{ padding: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between' }}>
                    <h2>Teacher Portal</h2>
                    <button onClick={() => { localStorage.clear(); window.location.href = '/#/login'; }} className="btn-secondary">Logout</button>
                </nav>

                {error && <div className="error-message" style={{ marginBottom: '1rem' }}>{error}</div>}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                    {/* Create Session Form */}
                    {!activeSession && (
                        <div className="card">
                            <h3>Create New Session</h3>
                            <form onSubmit={handleCreateSession}>
                                <div className="form-group">
                                    <label>Session Type</label>
                                    <select
                                        value={sessionData.session_type}
                                        onChange={(e) => setSessionData({ ...sessionData, session_type: e.target.value })}
                                    >
                                        <option value="lecture">Lecture</option>
                                        <option value="lab">Lab</option>
                                        <option value="hostel">Hostel</option>
                                        <option value="bus">Bus</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Topic / Subject</label>
                                    <input
                                        type="text"
                                        value={sessionData.topic}
                                        onChange={(e) => setSessionData({ ...sessionData, topic: e.target.value })}
                                        required
                                        placeholder="e.g. Data Structures"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Room / Device ID (Optional)</label>
                                    <input
                                        type="text"
                                        value={sessionData.device_id}
                                        onChange={(e) => setSessionData({ ...sessionData, device_id: e.target.value })}
                                        placeholder="e.g. ROOM-101"
                                    />
                                    <small style={{ color: 'var(--text-muted)' }}>Enter ID (e.g. ROOM-101) to auto-sync with IoT screen</small>
                                </div>
                                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                                    Generate QR Code & Start
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Active Session Display */}
                    {activeSession && (
                        <div className="card" style={{ textAlign: 'center', borderColor: '#00D1FF' }}>
                            <h3 style={{ color: '#00D1FF' }}>Session Active: {activeSession.topic}</h3>
                            <p style={{ margin: '1rem 0' }}>Scan to mark attendance</p>

                            <div style={{ background: 'white', padding: '1rem', display: 'inline-block', borderRadius: '12px', margin: '1rem 0' }}>
                                <QRCode value={activeSession.id} size={256} />
                            </div>

// ... inside activeSession block
                            <div style={{ textAlign: 'left', marginTop: '1rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                <p><strong>Session ID:</strong> {activeSession.id}</p>


                            </div>

                            {/* Live Attendance Table */}
                            <div style={{ marginTop: '2rem', textAlign: 'left' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h4>Live Attendance ({attendees.length})</h4>
                                    <button 
                                        onClick={() => handleExportSession(activeSession.id)} 
                                        className="btn-secondary" 
                                        style={{ padding: '0.5rem 1rem', background: '#28a745', border: 'none' }}
                                        title="Download Excel Report"
                                    >
                                        📥 Export Excel
                                    </button>
                                </div>

                                <div style={{ maxHeight: '300px', overflowY: 'auto', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Time</th>
                                                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Roll No</th>
                                                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Name</th>
                                                <th style={{ padding: '0.8rem', textAlign: 'center' }}>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {attendees.length === 0 ? (
                                                <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Waiting for scans...</td></tr>
                                            ) : (
                                                attendees.map(record => (
                                                    <tr key={record.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                        <td style={{ padding: '0.8rem' }}>{new Date(record.scan_timestamp).toLocaleTimeString()}</td>
                                                        <td style={{ padding: '0.8rem' }}>{record.Student?.roll_no || '-'}</td>
                                                        <td style={{ padding: '0.8rem' }}>{record.Student?.name || 'Unknown'}</td>
                                                        <td style={{ padding: '0.8rem', textAlign: 'center' }}>
                                                            <span style={{ color: '#34d399', fontWeight: 'bold' }}>Present</span>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <button
                                onClick={handleEndSession}
                                className="btn-primary"
                                style={{ background: '#FF4B4B', marginTop: '2rem', width: '100%' }}
                            >
                                End Session
                            </button>
                        </div>
                    )}

                    {/* Past Sessions History */}
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3>Past Sessions</h3>
                            <button 
                                onClick={handleExportAllSessions} 
                                className="btn-secondary" 
                                style={{ padding: '0.5rem 1rem', background: '#007bff', border: 'none' }}
                                title="Export all sessions summary"
                            >
                                📊 Export All
                            </button>
                        </div>
                        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto' }}>
                            {history.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)' }}>No past sessions found.</p>
                            ) : (
                                history.map(session => (
                                    <div key={session.id}
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            padding: '1rem',
                                            borderRadius: '8px',
                                            borderLeft: session.is_active ? '4px solid #00D1FF' : '4px solid gray',
                                            transition: 'background 0.2s'
                                        }}
                                    >
                                        <div style={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span 
                                                onClick={() => {
                                                    if (session.is_active) {
                                                        setActiveSession(session);
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }
                                                }}
                                                style={{cursor: session.is_active ? 'pointer' : 'default'}}
                                            >
                                                {session.topic || session.session_type}
                                                {session.is_active && <span style={{ fontSize: '1.2rem', marginLeft: '0.5rem' }}>👉</span>}
                                            </span>
                                            {!session.is_active && (
                                                <button 
                                                    onClick={() => handleExportSession(session.id)}
                                                    style={{
                                                        padding: '0.3rem 0.6rem',
                                                        background: '#28a745',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.8rem'
                                                    }}
                                                    title="Export this session"
                                                >
                                                    📥
                                                </button>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                            {new Date(session.createdAt).toLocaleString()}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                                            <span>Status: {session.is_active ? <span style={{ color: '#00D1FF' }}>Active</span> : 'Ended'}</span>
                                            {session.is_active && <span style={{ fontSize: '0.7rem', background: '#00D1FF', color: 'black', padding: '2px 6px', borderRadius: '4px' }}>RUNNING</span>}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
