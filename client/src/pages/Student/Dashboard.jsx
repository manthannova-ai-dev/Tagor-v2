import React from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Attendance from './Attendance';
import Library from './Library';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const username = localStorage.getItem('username');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path) => location.pathname.includes(path);

    return (
        <div style={{ minHeight: '100vh', padding: '1rem' }}>
            <nav className="glass-panel" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 2rem',
                marginBottom: '2rem'
            }}>
                <h2 style={{ color: 'var(--primary)' }}>Student Portal</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span>Welcome, {username}</span>
                    <button
                        onClick={handleLogout}
                        style={{
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            color: 'white',
                            borderRadius: '8px'
                        }}
                    >Logout</button>
                </div>
            </nav>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <Link to="/student" style={{ textDecoration: 'none' }}>
                    <div className={`glass-panel ${!isActive('library') ? 'active-tab' : ''}`} style={{
                        padding: '1rem 2rem',
                        color: 'white',
                        background: !isActive('library') ? 'var(--primary-glow)' : 'transparent',
                        cursor: 'pointer'
                    }}>
                        Attendance
                    </div>
                </Link>
                <Link to="/student/library" style={{ textDecoration: 'none' }}>
                    <div className={`glass-panel ${isActive('library') ? 'active-tab' : ''}`} style={{
                        padding: '1rem 2rem',
                        color: 'white',
                        background: isActive('library') ? 'var(--primary-glow)' : 'transparent',
                        cursor: 'pointer'
                    }}>
                        Library
                    </div>
                </Link>
            </div>

            <div className="content-area">
                <Routes>
                    <Route path="/" element={<Attendance />} />
                    <Route path="/library" element={<Library />} />
                </Routes>
            </div>
        </div>
    );
};

export default StudentDashboard;
