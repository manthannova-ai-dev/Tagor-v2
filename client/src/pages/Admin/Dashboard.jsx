import React, { useState } from 'react';
import { API_BASE_URL } from '../../config';
import StudentRegistry from './StudentRegistry';
import AttendanceManager from './AttendanceManager';
import UserManagement from './UserManagement';
import RegistrationRequests from './RegistrationRequests';
import RegistrationCodes from './RegistrationCodes';

const AdminDashboard = () => {

    const [message, setMessage] = useState('');
    const [tab, setTab] = useState('overview'); // overview, import, registry, actions, attendance, users, requests, codes

    // --- Search State ---
    const [filters, setFilters] = useState({ roll_no: '', branch: '', year: '' });
    const [students, setStudents] = useState([]);
    const [searching, setSearching] = useState(false);

    const handleFileUpload = async (type, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setMessage(`Uploading ${file.name}...`);
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/admin/upload/${type}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });

            const resData = await res.json();
            setMessage(res.ok ? 'Success: ' + resData.message : 'Error: ' + resData.message);
        } catch (err) {
            setMessage('Upload Failed: ' + err.message);
        }
    };

    const handleSearch = async () => {
        setSearching(true);
        try {
            const query = new URLSearchParams(filters).toString();
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/admin/students?${query}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setStudents(data);
            else setMessage('Search Failed: ' + data.message);
        } catch (err) {
            setMessage('Network Error');
        } finally {
            setSearching(false);
        }
    };

    const handlePromoteYear = async () => {
        if (!window.confirm("Are you sure? This will promote ALL students (FE->SE, SE->TE, etc.) and mark BE students as Graduated.")) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/admin/promote-year`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setMessage(res.ok ? 'Success: ' + data.message : 'Error: ' + data.message);
        } catch (err) {
            setMessage('Promotion Failed');
        }
    };

    const TabButton = ({ name, label }) => (
        <button
            onClick={() => setTab(name)}
            className={tab === name ? 'btn-primary' : 'btn-secondary'}
            style={{ marginRight: '1rem' }}
        >
            {label}
        </button>
    );

    return (
        <div style={{ padding: '2rem' }}>
            <nav className="glass-panel" style={{ padding: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Admin Portal</h2>
                <div>
                    <button onClick={() => { localStorage.clear(); window.location.href = '/login'; }} className="btn-secondary">Logout</button>
                </div>
            </nav>

            <div style={{ marginBottom: '2rem' }}>
                <TabButton name="overview" label="Search & Overview" />
                <TabButton name="attendance" label="Attendance Manager" />
                <TabButton name="users" label="User Management" />
                <TabButton name="requests" label="Registration Requests" />
                <TabButton name="codes" label="Registration Codes" />
                <TabButton name="import" label="Bulk Import" />
                <TabButton name="registry" label="Student Registry" />
                <TabButton name="actions" label="Actions" />
            </div>

            {message && <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}>{message}</div>}

            {/* TAB: USER MANAGEMENT */}
            {tab === 'users' && <UserManagement />}

            {/* TAB: REGISTRATION REQUESTS */}
            {tab === 'requests' && <RegistrationRequests />}

            {/* TAB: REGISTRATION CODES */}
            {tab === 'codes' && <RegistrationCodes />}

            {/* TAB: ATTENDANCE MANAGER */}
            {tab === 'attendance' && <AttendanceManager />}

            {/* TAB: OVERVIEW (SEARCH) */}
            {tab === 'overview' && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3>Search Students</h3>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                        <input
                            placeholder="PRN / Roll No"
                            value={filters.roll_no}
                            onChange={e => setFilters({ ...filters, roll_no: e.target.value })}
                            style={{ flex: 1, minWidth: '150px' }}
                        />
                        <select
                            value={filters.branch}
                            onChange={e => setFilters({ ...filters, branch: e.target.value })}
                            style={{ flex: 1, minWidth: '150px' }}
                        >
                            <option value="">All Branches</option>
                            <option value="CSE">CSE</option>
                            <option value="MECH">MECH</option>
                            <option value="ENTC">ENTC</option>
                            <option value="CE">CE</option>
                            <option value="IT">IT</option>
                        </select>
                        <select
                            value={filters.year}
                            onChange={e => setFilters({ ...filters, year: e.target.value })}
                            style={{ flex: 1, minWidth: '150px' }}
                        >
                            <option value="">All Years</option>
                            <option value="FE">FE</option>
                            <option value="SE">SE</option>
                            <option value="TE">TE</option>
                            <option value="BE">BE</option>
                        </select>
                        <button onClick={handleSearch} className="btn-primary" disabled={searching}>
                            {searching ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {students.length > 0 && (
                        <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem' }}>Roll No</th>
                                        <th style={{ padding: '1rem' }}>Name</th>
                                        <th style={{ padding: '1rem' }}>Branch</th>
                                        <th style={{ padding: '1rem' }}>Year</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map(student => (
                                        <tr key={student.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '1rem' }}>{student.roll_no}</td>
                                            <td style={{ padding: '1rem' }}>{student.name}</td>
                                            <td style={{ padding: '1rem' }}>{student.branch}</td>
                                            <td style={{ padding: '1rem' }}>{student.year}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* TAB: IMPORT */}
            {tab === 'import' && (
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                    <div className="glass-panel" style={{ flex: 1, padding: '2rem', minWidth: '300px' }}>
                        <h3>Import Students (Excel/CSV)</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Required: name, roll_no, year, branch, is_hostel
                        </p>
                        <input
                            type="file"
                            accept=".xlsx, .xls, .csv"
                            onChange={(e) => handleFileUpload('students', e.target.files[0])}
                            style={{ width: '100%', marginBottom: '1rem', color: 'white' }}
                        />
                    </div>

                    {/* Book Import */}
                    <div className="glass-panel" style={{ flex: 1, padding: '2rem', minWidth: '300px' }}>
                        <h3>Import Books (Excel/CSV)</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Required columns: title, author, isbn
                        </p>
                        <input
                            type="file"
                            accept=".xlsx, .xls, .csv"
                            onChange={(e) => handleFileUpload('books', e.target.files[0])}
                            style={{ width: '100%', marginBottom: '1rem', color: 'white' }}
                        />
                    </div>
                </div>
            )}

            {/* TAB: REGISTRY */}
            {tab === 'registry' && <StudentRegistry />}

            {/* TAB: ACTIONS */}
            {tab === 'actions' && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3>Academic Year Management</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                        Use this feature at the end of the academic year. It will automatically promote students to the next year (e.g., FE to SE).
                    </p>
                    <button onClick={handlePromoteYear} className="btn-primary" style={{ background: '#ef4444' }}>
                        Promote All Students (Next Year)
                    </button>
                    <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#ef4444' }}>
                        Warning: This action cannot be undone easily.
                    </p>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
