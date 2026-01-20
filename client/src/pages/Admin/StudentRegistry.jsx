import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

const StudentRegistry = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('FE'); // FE, SE, TE, BE

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/admin/students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setStudents(data);
        } catch (error) {
            console.error('Failed to fetch students:', error);
        } finally {
            setLoading(false);
        }
    };

    // Grouping Logic
    const groupedStudents = students.reduce((acc, student) => {
        const year = student.year || 'Unknown';
        const branch = student.branch || 'General';

        if (!acc[year]) acc[year] = {};
        if (!acc[year][branch]) acc[year][branch] = [];

        acc[year][branch].push(student);
        return acc;
    }, {});

    const renderStudentList = (year) => {
        if (!groupedStudents[year]) return <p style={{ color: 'var(--text-muted)' }}>No students found for {year}</p>;

        return Object.keys(groupedStudents[year]).map(branch => (
            <div key={branch} style={{ marginBottom: '2rem' }}>
                <h4 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', color: 'var(--secondary)' }}>
                    {branch} Department
                </h4>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', color: 'white' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                <th style={{ padding: '0.5rem' }}>Roll No</th>
                                <th style={{ padding: '0.5rem' }}>Name</th>
                                <th style={{ padding: '0.5rem' }}>Year</th>
                                <th style={{ padding: '0.5rem' }}>Hostel</th>
                            </tr>
                        </thead>
                        <tbody>
                            {groupedStudents[year][branch].map(student => (
                                <tr key={student.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '0.5rem' }}>{student.roll_no}</td>
                                    <td style={{ padding: '0.5rem' }}>{student.name}</td>
                                    <td style={{ padding: '0.5rem' }}>{student.year}</td>
                                    <td style={{ padding: '0.5rem' }}>{student.is_hostel_resident ? 'Yes' : 'No'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        ));
    };

    if (loading) return <div>Loading Registry...</div>;

    const tabs = ['FE', 'SE', 'TE', 'BE'];

    return (
        <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Student Registry</h3>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)' }}>
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                            color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                            padding: '0.5rem 1rem',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: activeTab === tab ? 'bold' : 'normal'
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div>
                {renderStudentList(activeTab)}
            </div>
        </div>
    );
};

export default StudentRegistry;
