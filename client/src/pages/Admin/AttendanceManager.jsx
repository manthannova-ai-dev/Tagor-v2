import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

const AttendanceManager = () => {
    const [sessions, setSessions] = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/attendance/sessions/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSessions(data);
            }
        } catch (err) {
            console.error("Failed to fetch sessions", err);
        }
    };

    const fetchRecords = async (sessionId) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/attendance/session/${sessionId}/records`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setRecords(data);
            }
        } catch (err) {
            console.error("Failed to fetch records", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSessionClick = (session) => {
        setSelectedSession(session);
        fetchRecords(session.id);
    };

    const toggleStatus = async (recordId, currentStatus) => {
        const newStatus = currentStatus === 'present' ? 'absent' : 'present';
        
        // Optimistic update
        setRecords(prev => prev.map(r => r.id === recordId ? { ...r, status: newStatus } : r));

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/attendance/record/${recordId}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}` 
                },
                body: JSON.stringify({ status: newStatus })
            });
            
            if (!res.ok) throw new Error('Update failed');
        } catch (err) {
            setMessage('Failed to update record');
            // Revert on failure
            setRecords(prev => prev.map(r => r.id === recordId ? { ...r, status: currentStatus } : r));
        }
    };

    return (
        <div style={{ display: 'flex', gap: '2rem', height: '70vh' }}>
            {/* Session List */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '1rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Sessions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {sessions.map(session => (
                        <div 
                            key={session.id}
                            onClick={() => handleSessionClick(session)}
                            style={{
                                padding: '1rem',
                                borderRadius: '8px',
                                background: selectedSession?.id === session.id ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{ fontWeight: 'bold' }}>{session.topic || session.session_type}</div>
                            <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                                {new Date(session.createdAt).toLocaleString()}
                            </div>
                            <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                                {session.is_active ? '🟢 Active' : '🔴 Ended'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Records List */}
            <div style={{ flex: 2, background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
                {selectedSession ? (
                    <>
                        <div style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                            <h3>{selectedSession.topic}</h3>
                            <p style={{ opacity: 0.7 }}>{new Date(selectedSession.createdAt).toLocaleString()}</p>
                        </div>

                        {loading ? (
                            <p>Loading records...</p>
                        ) : (
                            <div style={{ flex: 1, overflowY: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            <th style={{ padding: '0.8rem' }}>Roll No</th>
                                            <th style={{ padding: '0.8rem' }}>Name</th>
                                            <th style={{ padding: '0.8rem' }}>Time</th>
                                            <th style={{ padding: '0.8rem', textAlign: 'center' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {records.length === 0 ? (
                                            <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center', opacity: 0.5 }}>No attendance records found</td></tr>
                                        ) : (
                                            records.map(record => (
                                                <tr key={record.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                    <td style={{ padding: '0.8rem' }}>{record.Student?.roll_no}</td>
                                                    <td style={{ padding: '0.8rem' }}>{record.Student?.name}</td>
                                                    <td style={{ padding: '0.8rem', opacity: 0.7 }}>{new Date(record.scan_timestamp).toLocaleTimeString()}</td>
                                                    <td style={{ padding: '0.8rem', textAlign: 'center' }}>
                                                        <button 
                                                            onClick={() => toggleStatus(record.id, record.status)}
                                                            style={{
                                                                padding: '0.4rem 1rem',
                                                                borderRadius: '20px',
                                                                border: 'none',
                                                                cursor: 'pointer',
                                                                fontWeight: 'bold',
                                                                background: record.status === 'present' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(248, 113, 113, 0.2)',
                                                                color: record.status === 'present' ? '#34d399' : '#f87171',
                                                                minWidth: '80px'
                                                            }}
                                                        >
                                                            {record.status.toUpperCase()}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.5 }}>
                        Select a session to view records
                    </div>
                )}
            </div>
        </div>
    );
};

export default AttendanceManager;
