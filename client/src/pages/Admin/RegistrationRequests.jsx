import { useState, useEffect } from 'react';
import { getApiUrl } from '../../config';
import './RegistrationRequests.css';

function RegistrationRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [adminNotes, setAdminNotes] = useState('');
    const [rejectReason, setRejectReason] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration/requests`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                setRequests(data);
            }
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        if (!window.confirm('Approve this registration?')) return;
        
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration/approve/${id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ admin_notes: adminNotes })
            });
            
            if (response.ok) {
                alert('Registration approved successfully!');
                fetchRequests();
                setSelectedRequest(null);
                setAdminNotes('');
            } else {
                const data = await response.json();
                alert(data.error || 'Failed to approve registration');
            }
        } catch (error) {
            console.error('Error approving request:', error);
            alert('Failed to approve registration');
        }
    };

    const handleReject = async (id) => {
        if (!rejectReason) {
            alert('Please provide a reason for rejection');
            return;
        }
        
        if (!window.confirm('Reject this registration?')) return;
        
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration/reject/${id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ reason: rejectReason })
            });
            
            if (response.ok) {
                alert('Registration rejected');
                fetchRequests();
                setSelectedRequest(null);
                setRejectReason('');
            } else {
                const data = await response.json();
                alert(data.error || 'Failed to reject registration');
            }
        } catch (error) {
            console.error('Error rejecting request:', error);
            alert('Failed to reject registration');
        }
    };

    if (loading) return <div>Loading requests...</div>;

    return (
        <div className="registration-requests">
            <h2>Registration Requests</h2>
            
            {requests.length === 0 ? (
                <div className="no-requests">
                    <p>No pending registration requests</p>
                </div>
            ) : (
                <div className="requests-grid">
                    {requests.map(request => (
                        <div key={request.id} className="request-card">
                            <div className="request-header">
                                <h3>{request.name}</h3>
                                <span className={`badge ${request.role}`}>
                                    {request.role}
                                </span>
                            </div>
                            
                            <div className="request-details">
                                <p><strong>Username:</strong> {request.username}</p>
                                <p><strong>Email:</strong> {request.email}</p>
                                <p>
                                    <strong>Email Verified:</strong> 
                                    {request.email_verified ? ' ✓ Yes' : ' ✗ No'}
                                </p>
                                
                                {request.role === 'student' && (
                                    <>
                                        <p><strong>Roll No:</strong> {request.roll_no}</p>
                                        <p><strong>Year:</strong> {request.year}</p>
                                        <p><strong>Branch:</strong> {request.branch}</p>
                                    </>
                                )}
                                
                                {request.role === 'teacher' && (
                                    <>
                                        <p><strong>Employee ID:</strong> {request.employee_id}</p>
                                        <p><strong>Department:</strong> {request.department}</p>
                                    </>
                                )}
                                
                                <p><strong>Code Used:</strong> {request.registration_code}</p>
                                <p><strong>Submitted:</strong> {new Date(request.createdAt).toLocaleString()}</p>
                            </div>
                            
                            {selectedRequest === request.id ? (
                                <div className="action-panel">
                                    <textarea
                                        placeholder="Admin notes (optional)"
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                    />
                                    <textarea
                                        placeholder="Reason for rejection (if rejecting)"
                                        value={rejectReason}
                                        onChange={(e) => setRejectReason(e.target.value)}
                                    />
                                    <div className="action-buttons">
                                        <button 
                                            className="approve-btn"
                                            onClick={() => handleApprove(request.id)}
                                        >
                                            ✓ Approve
                                        </button>
                                        <button 
                                            className="reject-btn"
                                            onClick={() => handleReject(request.id)}
                                        >
                                            ✗ Reject
                                        </button>
                                        <button 
                                            className="cancel-btn"
                                            onClick={() => {
                                                setSelectedRequest(null);
                                                setAdminNotes('');
                                                setRejectReason('');
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button 
                                    className="review-btn"
                                    onClick={() => setSelectedRequest(request.id)}
                                >
                                    Review Request
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default RegistrationRequests;
