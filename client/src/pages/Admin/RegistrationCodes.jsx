import { useState, useEffect } from 'react';
import { getApiUrl } from '../../config';
import './RegistrationCodes.css';

function RegistrationCodes() {
    const [codes, setCodes] = useState([]);
    const [showGenerator, setShowGenerator] = useState(false);
    const [genForm, setGenForm] = useState({
        role: 'student',
        count: 10,
        batch: '',
        expires_in_days: 30
    });

    useEffect(() => {
        fetchCodes();
    }, []);

    const fetchCodes = async () => {
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration-codes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                setCodes(data);
            }
        } catch (error) {
            console.error('Error fetching codes:', error);
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        
        console.log('Generating codes with:', genForm);
        
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            console.log('API URL:', apiUrl);
            
            const response = await fetch(`${apiUrl}/api/registration-codes/generate`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(genForm)
            });
            
            const data = await response.json();
            console.log('Response:', response.status, data);
            
            if (response.ok) {
                alert(`${genForm.count} codes generated successfully!`);
                fetchCodes();
                setShowGenerator(false);
                setGenForm({ role: 'student', count: 10, batch: '', expires_in_days: 30 });
            } else {
                console.error('Generation failed:', data);
                alert(data.error || 'Failed to generate codes');
            }
        } catch (error) {
            console.error('Error generating codes:', error);
            alert('Failed to generate codes: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this code?')) return;
        
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration-codes/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                fetchCodes();
            } else {
                const data = await response.json();
                alert(data.error || 'Failed to delete code');
            }
        } catch (error) {
            console.error('Error deleting code:', error);
        }
    };

    const copyToClipboard = (code) => {
        navigator.clipboard.writeText(code);
        alert('Code copied to clipboard!');
    };

    const exportCodes = () => {
        const csvContent = "Code,Role,Batch,Status,Expires\n" + 
            codes.map(c => `${c.code},${c.role},${c.batch || 'N/A'},${c.is_used ? 'Used' : 'Available'},${c.expires_at || 'Never'}`).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `registration-codes-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    return (
        <div className="registration-codes">
            <div className="header">
                <h2>Registration Codes</h2>
                <div className="header-actions">
                    <button onClick={() => setShowGenerator(!showGenerator)} className="btn-primary">
                        + Generate Codes
                    </button>
                    <button onClick={exportCodes} className="btn-secondary">
                        📥 Export CSV
                    </button>
                </div>
            </div>
            
            {showGenerator && (
                <div className="code-generator glass-panel">
                    <h3>Generate Registration Codes</h3>
                    <form onSubmit={handleGenerate}>
                        <div className="form-row">
                            <div>
                                <label>Role:</label>
                                <select 
                                    value={genForm.role} 
                                    onChange={(e) => setGenForm({...genForm, role: e.target.value})}
                                >
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                </select>
                            </div>
                            
                            <div>
                                <label>Count:</label>
                                <input 
                                    type="number" 
                                    min="1" 
                                    max="1000"
                                    value={genForm.count}
                                    onChange={(e) => setGenForm({...genForm, count: e.target.value})}
                                />
                            </div>
                            
                            <div>
                                <label>Batch (Optional):</label>
                                <input 
                                    type="text" 
                                    placeholder="e.g., 2024-CSE"
                                    value={genForm.batch}
                                    onChange={(e) => setGenForm({...genForm, batch: e.target.value})}
                                />
                            </div>
                            
                            <div>
                                <label>Expires In (Days):</label>
                                <input 
                                    type="number" 
                                    min="0"
                                    value={genForm.expires_in_days}
                                    onChange={(e) => setGenForm({...genForm, expires_in_days: e.target.value})}
                                />
                                <small>0 = Never expires</small>
                            </div>
                        </div>
                        
                        <div className="form-actions">
                            <button type="submit" className="btn-primary">Generate</button>
                            <button type="button" onClick={() => setShowGenerator(false)} className="btn-secondary">Cancel</button>
                        </div>
                    </form>
                </div>
            )}
            
            <div className="codes-stats">
                <div className="stat-card">
                    <h4>Total Codes</h4>
                    <p>{codes.length}</p>
                </div>
                <div className="stat-card">
                    <h4>Available</h4>
                    <p>{codes.filter(c => !c.is_used).length}</p>
                </div>
                <div className="stat-card">
                    <h4>Used</h4>
                    <p>{codes.filter(c => c.is_used).length}</p>
                </div>
            </div>
            
            <table className="codes-table">
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Role</th>
                        <th>Batch</th>
                        <th>Status</th>
                        <th>Used By</th>
                        <th>Expires</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {codes.map(code => (
                        <tr key={code.id} className={code.is_used ? 'used' : ''}>
                            <td>
                                <code>{code.code}</code>
                                {!code.is_used && (
                                    <button 
                                        className="copy-btn"
                                        onClick={() => copyToClipboard(code.code)}
                                        title="Copy code"
                                    >
                                        📋
                                    </button>
                                )}
                            </td>
                            <td><span className={`badge ${code.role}`}>{code.role}</span></td>
                            <td>{code.batch || '-'}</td>
                            <td>
                                <span className={`status ${code.is_used ? 'used' : 'available'}`}>
                                    {code.is_used ? 'Used' : 'Available'}
                                </span>
                            </td>
                            <td>{code.used_by || '-'}</td>
                            <td>{code.expires_at ? new Date(code.expires_at).toLocaleDateString() : 'Never'}</td>
                            <td>
                                {!code.is_used && (
                                    <button 
                                        className="delete-btn"
                                        onClick={() => handleDelete(code.id)}
                                        title="Delete code"
                                    >
                                        🗑️
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default RegistrationCodes;
