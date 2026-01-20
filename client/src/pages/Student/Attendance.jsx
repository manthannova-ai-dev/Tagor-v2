import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../config';
import { BarcodeScanner, BarcodeFormat, LensFacing } from '@capacitor-mlkit/barcode-scanning';

const Attendance = () => {
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [isSupported, setIsSupported] = useState(false);
    const [statistics, setStatistics] = useState(null);
    const [activeView, setActiveView] = useState('scan'); // 'scan' or 'stats'

    useEffect(() => {
        console.log('Attendance Component Mounted');
        console.log('API_BASE_URL:', API_BASE_URL);

        // Role Check
        const role = localStorage.getItem('role');
        if (role !== 'student') {
            alert('You are logged in as ' + role + '. Please logout and login as a Student.');
            window.location.href = '/login';
            return;
        }

        fetchHistory();
        fetchStatistics();

        BarcodeScanner.isSupported().then((result) => {
            setIsSupported(result.supported);
        });

        // Cleanup listener on unmount
        return () => {
            BarcodeScanner.removeAllListeners();
        };
    }, []);

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = `${API_BASE_URL}/api/attendance/student/history`;
            console.log('Fetching history from:', url);
            
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const contentType = res.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const data = await res.json();
                if (res.ok) setHistory(data);
                else console.error('Server returned error:', data);
            } else {
                const text = await res.text();
                console.error('Received non-JSON response:', text.substring(0, 100));
            }
        } catch (err) {
            console.error('Fetch history error:', err);
        }
    };

    const fetchStatistics = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = `${API_BASE_URL}/api/attendance/student/statistics`;
            console.log('Fetching statistics from:', url);

            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const contentType = res.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const data = await res.json();
                if (res.ok) setStatistics(data);
                else console.error('Server returned error:', data);
            } else {
                const text = await res.text();
                console.error('Received non-JSON response:', text.substring(0, 100));
            }
        } catch (err) {
            console.error('Fetch statistics error:', err);
        }
    };

    const startScan = async () => {
        try {
            const granted = await requestPermissions();
            if (!granted) {
                setMessage('Camera permission denied.');
                return;
            }

            // Start Scanning for QR Codes only (Back Camera)
            const { barcodes } = await BarcodeScanner.scan({
                formats: [BarcodeFormat.QrCode],
                lensFacing: LensFacing.Back
            });

            if (barcodes.length > 0) {
                // Haptic Feedback (Vibration)
                if (navigator.vibrate) navigator.vibrate(200);

                const scannedData = barcodes[0].rawValue;
                handleMarkAttendance(scannedData);
            }
        } catch (error) {
            console.error('Scan error:', error);
            setMessage('Scan cancelled or failed: ' + error.message);
        }
    };

    const requestPermissions = async () => {
        const { camera } = await BarcodeScanner.requestPermissions();
        return camera === 'granted' || camera === 'limited';
    };

    const handleMarkAttendance = async (sessionId) => {
        setLoading(true);
        setMessage('Processing Scan...');

        // Get Location
        if (!navigator.geolocation) {
            setMessage('Geolocation is not supported by your browser');
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;

            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_BASE_URL}/api/attendance/mark`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        session_id: sessionId,
                        lat: latitude,
                        lng: longitude
                    })
                });

                const data = await res.json();
                const msg = data.message || data.error || 'Unknown error';
                setMessage(res.ok ? 'Success: ' + msg : 'Error: ' + msg);

                if (res.ok) {
                    fetchHistory();
                    fetchStatistics();
                }
            } catch (err) {
                console.error(err);
                setMessage('Network Error: ' + err.message);
            } finally {
                setLoading(false);
            }
        }, (err) => {
            setMessage('Location access denied. Please enable location.');
            setLoading(false);
        });
    };

    return (
        <div className="glass-panel p-6" style={{ padding: '2rem' }}>
            {/* Toggle Buttons */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setActiveView('scan')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: activeView === 'scan' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: activeView === 'scan' ? 'bold' : 'normal'
                    }}
                >
                    📷 Scan QR
                </button>
                <button
                    onClick={() => setActiveView('stats')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: activeView === 'stats' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: activeView === 'stats' ? 'bold' : 'normal'
                    }}
                >
                    📊 My Attendance
                </button>
            </div>

            {/* Scan View */}
            {activeView === 'scan' && (
                <>
                    <h3 style={{ marginBottom: '1rem' }}>Mark Attendance</h3>
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        {/* Scanner Section */}
                        <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

                            <div style={{
                                width: '100%',
                                minHeight: '200px',
                                background: 'rgba(0,0,0,0.2)',
                                borderRadius: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexDirection: 'column',
                                padding: '2rem',
                                marginBottom: '1rem'
                            }}>
                                {isSupported ? (
                                    <>
                                        <p style={{ marginBottom: '1rem', color: '#ccc' }}>Click below to open Native Scanner</p>
                                        <button
                                            onClick={startScan}
                                            className="btn-primary"
                                            style={{ padding: '1rem 2rem', fontSize: '1.2rem' }}
                                        >
                                            📷 Start Scan
                                        </button>
                                    </>
                                ) : (
                                    <p style={{ color: 'orange' }}>Scanner not supported on this device/browser.</p>
                                )}
                            </div>

                            {message && (
                                <div style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: message.startsWith('Success') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                    borderRadius: '8px',
                                    textAlign: 'center',
                                    border: message.startsWith('Success') ? '1px solid #10B981' : '1px solid #EF4444'
                                }}>
                                    {message}
                                </div>
                            )}
                        </div>

                        {/* History Section */}
                        <div style={{ flex: 1, minWidth: '300px' }}>
                            <h4>Recent Attendance</h4>
                            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto' }}>
                                {history.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No records found.</p> :
                                    history.slice(0, 10).map(record => (
                                        <div key={record.id} style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            padding: '1rem',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            justifyContent: 'space-between'
                                        }}>
                                            <div>
                                                <div style={{ fontWeight: '500' }}>{record.AttendanceSession?.topic || record.AttendanceSession?.session_type}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                    {new Date(record.scan_timestamp).toLocaleString()}
                                                </div>
                                            </div>
                                            <span style={{
                                                color: record.status === 'present' ? '#34d399' : '#f87171',
                                                fontWeight: 'bold'
                                            }}>{record.status.toUpperCase()}</span>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Statistics View */}
            {activeView === 'stats' && statistics && (
                <>
                    <h3 style={{ marginBottom: '2rem' }}>My Attendance Statistics</h3>
                    
                    {/* Overall Summary Card */}
                    <div style={{
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        padding: '2rem',
                        borderRadius: '16px',
                        marginBottom: '2rem',
                        textAlign: 'center'
                    }}>
                        <h2 style={{ fontSize: '3rem', margin: '0.5rem 0' }}>{statistics.overallPercentage}%</h2>
                        <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>Overall Attendance</p>
                        <p style={{ fontSize: '0.9rem', opacity: 0.7, marginTop: '0.5rem' }}>
                            {statistics.present} out of {statistics.total} sessions attended
                        </p>
                    </div>

                    {/* Period Statistics Grid */}
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                        gap: '1.5rem',
                        marginBottom: '2rem'
                    }}>
                        {/* Daily */}
                        <div style={{
                            background: 'rgba(255,255,255,0.05)',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h4 style={{ margin: 0 }}>📅 Today</h4>
                                <span style={{ 
                                    fontSize: '1.5rem', 
                                    fontWeight: 'bold',
                                    color: statistics.daily.percentage >= 75 ? '#34d399' : statistics.daily.percentage >= 50 ? '#fbbf24' : '#f87171'
                                }}>
                                    {statistics.daily.percentage}%
                                </span>
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                {statistics.daily.present} / {statistics.daily.total} sessions
                            </div>
                            <div style={{ 
                                marginTop: '1rem',
                                height: '6px',
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: '3px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${statistics.daily.percentage}%`,
                                    height: '100%',
                                    background: statistics.daily.percentage >= 75 ? '#34d399' : statistics.daily.percentage >= 50 ? '#fbbf24' : '#f87171',
                                    transition: 'width 0.3s ease'
                                }}></div>
                            </div>
                        </div>

                        {/* Weekly */}
                        <div style={{
                            background: 'rgba(255,255,255,0.05)',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h4 style={{ margin: 0 }}>📆 This Week</h4>
                                <span style={{ 
                                    fontSize: '1.5rem', 
                                    fontWeight: 'bold',
                                    color: statistics.weekly.percentage >= 75 ? '#34d399' : statistics.weekly.percentage >= 50 ? '#fbbf24' : '#f87171'
                                }}>
                                    {statistics.weekly.percentage}%
                                </span>
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                {statistics.weekly.present} / {statistics.weekly.total} sessions
                            </div>
                            <div style={{ 
                                marginTop: '1rem',
                                height: '6px',
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: '3px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${statistics.weekly.percentage}%`,
                                    height: '100%',
                                    background: statistics.weekly.percentage >= 75 ? '#34d399' : statistics.weekly.percentage >= 50 ? '#fbbf24' : '#f87171',
                                    transition: 'width 0.3s ease'
                                }}></div>
                            </div>
                        </div>

                        {/* Monthly */}
                        <div style={{
                            background: 'rgba(255,255,255,0.05)',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h4 style={{ margin: 0 }}>🗓️ This Month</h4>
                                <span style={{ 
                                    fontSize: '1.5rem', 
                                    fontWeight: 'bold',
                                    color: statistics.monthly.percentage >= 75 ? '#34d399' : statistics.monthly.percentage >= 50 ? '#fbbf24' : '#f87171'
                                }}>
                                    {statistics.monthly.percentage}%
                                </span>
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                {statistics.monthly.present} / {statistics.monthly.total} sessions
                            </div>
                            <div style={{ 
                                marginTop: '1rem',
                                height: '6px',
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: '3px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${statistics.monthly.percentage}%`,
                                    height: '100%',
                                    background: statistics.monthly.percentage >= 75 ? '#34d399' : statistics.monthly.percentage >= 50 ? '#fbbf24' : '#f87171',
                                    transition: 'width 0.3s ease'
                                }}></div>
                            </div>
                        </div>

                        {/* Yearly */}
                        <div style={{
                            background: 'rgba(255,255,255,0.05)',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h4 style={{ margin: 0 }}>📊 This Year</h4>
                                <span style={{ 
                                    fontSize: '1.5rem', 
                                    fontWeight: 'bold',
                                    color: statistics.yearly.percentage >= 75 ? '#34d399' : statistics.yearly.percentage >= 50 ? '#fbbf24' : '#f87171'
                                }}>
                                    {statistics.yearly.percentage}%
                                </span>
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                {statistics.yearly.present} / {statistics.yearly.total} sessions
                            </div>
                            <div style={{ 
                                marginTop: '1rem',
                                height: '6px',
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: '3px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${statistics.yearly.percentage}%`,
                                    height: '100%',
                                    background: statistics.yearly.percentage >= 75 ? '#34d399' : statistics.yearly.percentage >= 50 ? '#fbbf24' : '#f87171',
                                    transition: 'width 0.3s ease'
                                }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Recent History */}
                    <div>
                        <h4 style={{ marginBottom: '1rem' }}>Recent Attendance History</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                            {history.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No records found.</p> :
                                history.slice(0, 15).map(record => (
                                    <div key={record.id} style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: '500' }}>{record.AttendanceSession?.topic || record.AttendanceSession?.session_type}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                {new Date(record.scan_timestamp).toLocaleString()}
                                            </div>
                                        </div>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem',
                                            fontWeight: 'bold',
                                            background: record.status === 'present' ? 'rgba(52, 211, 153, 0.2)' : 'rgba(248, 113, 113, 0.2)',
                                            color: record.status === 'present' ? '#34d399' : '#f87171'
                                        }}>{record.status.toUpperCase()}</span>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Attendance;
