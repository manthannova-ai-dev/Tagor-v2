import { useState, useEffect } from 'react';
import { getApiUrl } from '../../config';
import './UserManagement.css';

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [roleFilter, setRoleFilter] = useState('all');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'student',
        name: '',
        roll_no: '',
        year: 'FE',
        branch: 'Computer',
        is_hostel_resident: false
    });

    const [newPassword, setNewPassword] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if (roleFilter === 'all') {
            setFilteredUsers(users);
        } else {
            setFilteredUsers(users.filter(u => u.role === roleFilter));
        }
    }, [roleFilter, users]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/admin/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            
            // Ensure data is an array
            if (Array.isArray(data)) {
                setUsers(data);
                setFilteredUsers(data);
            } else {
                console.error('Expected array, got:', data);
                setUsers([]);
                setFilteredUsers([]);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
            setFilteredUsers([]);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();

            const payload = {
                username: formData.username,
                password: formData.password,
                role: formData.role
            };

            if (formData.role === 'student') {
                payload.studentInfo = {
                    name: formData.name,
                    roll_no: formData.roll_no,
                    year: formData.year,
                    branch: formData.branch,
                    is_hostel_resident: formData.is_hostel_resident
                };
            }

            const response = await fetch(`${apiUrl}/api/admin/users`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (response.ok) {
                alert('User created successfully!');
                setShowAddModal(false);
                resetForm();
                fetchUsers();
            } else {
                alert(data.message || 'Failed to create user');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
        setLoading(false);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();

            const payload = {
                username: formData.username,
                role: formData.role
            };

            if (formData.role === 'student') {
                payload.studentInfo = {
                    name: formData.name,
                    roll_no: formData.roll_no,
                    year: formData.year,
                    branch: formData.branch,
                    is_hostel_resident: formData.is_hostel_resident
                };
            }

            const response = await fetch(`${apiUrl}/api/admin/users/${selectedUser.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (response.ok) {
                alert('User updated successfully!');
                setShowEditModal(false);
                resetForm();
                fetchUsers();
            } else {
                alert(data.message || 'Failed to update user');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
        setLoading(false);
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();

            const response = await fetch(`${apiUrl}/api/admin/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();
            if (response.ok) {
                alert('User deleted successfully!');
                fetchUsers();
            } else {
                alert(data.message || 'Failed to delete user');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const apiUrl = getApiUrl();

            const response = await fetch(`${apiUrl}/api/admin/users/${selectedUser.id}/reset-password`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ newPassword })
            });

            const data = await response.json();
            if (response.ok) {
                alert('Password reset successfully!');
                setShowPasswordModal(false);
                setNewPassword('');
            } else {
                alert(data.message || 'Failed to reset password');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
        setLoading(false);
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setFormData({
            username: user.username,
            password: '',
            role: user.role,
            name: user.Student?.name || '',
            roll_no: user.Student?.roll_no || '',
            year: user.Student?.year || 'FE',
            branch: user.Student?.branch || 'Computer',
            is_hostel_resident: user.Student?.is_hostel_resident || false
        });
        setShowEditModal(true);
    };

    const openPasswordModal = (user) => {
        setSelectedUser(user);
        setNewPassword('');
        setShowPasswordModal(true);
    };

    const resetForm = () => {
        setFormData({
            username: '',
            password: '',
            role: 'student',
            name: '',
            roll_no: '',
            year: 'FE',
            branch: 'Computer',
            is_hostel_resident: false
        });
        setSelectedUser(null);
    };

    return (
        <div className="user-management">
            <div className="header">
                <h2>User Management</h2>
                <button className="btn-add" onClick={() => { resetForm(); setShowAddModal(true); }}>
                    ➕ Add User
                </button>
            </div>

            <div className="filters">
                <label>
                    Filter by Role:
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                        <option value="all">All</option>
                        <option value="admin">Admin</option>
                        <option value="teacher">Teacher</option>
                        <option value="student">Student</option>
                    </select>
                </label>
            </div>

            <div className="users-table">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Name</th>
                            <th>Roll No</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.username}</td>
                                <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                                <td>{user.Student?.name || '-'}</td>
                                <td>{user.Student?.roll_no || '-'}</td>
                                <td className="actions">
                                    <button className="btn-edit" onClick={() => openEditModal(user)}>✏️</button>
                                    <button className="btn-password" onClick={() => openPasswordModal(user)}>🔑</button>
                                    <button className="btn-delete" onClick={() => handleDeleteUser(user.id)}>🗑️</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Add New User</h3>
                        <form onSubmit={handleAddUser}>
                            <div className="form-group">
                                <label>Username *</label>
                                <input type="text" required value={formData.username} 
                                    onChange={(e) => setFormData({...formData, username: e.target.value})} />
                            </div>
                            <div className="form-group">
                                <label>Password *</label>
                                <input type="password" required value={formData.password} 
                                    onChange={(e) => setFormData({...formData, password: e.target.value})} />
                            </div>
                            <div className="form-group">
                                <label>Role *</label>
                                <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            {formData.role === 'student' && (
                                <>
                                    <div className="form-group">
                                        <label>Name</label>
                                        <input type="text" value={formData.name} 
                                            onChange={(e) => setFormData({...formData, name: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>Roll No</label>
                                        <input type="text" value={formData.roll_no} 
                                            onChange={(e) => setFormData({...formData, roll_no: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>Year</label>
                                        <select value={formData.year} onChange={(e) => setFormData({...formData, year: e.target.value})}>
                                            <option value="FE">FE</option>
                                            <option value="SE">SE</option>
                                            <option value="TE">TE</option>
                                            <option value="BE">BE</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Branch</label>
                                        <input type="text" value={formData.branch} 
                                            onChange={(e) => setFormData({...formData, branch: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>
                                            <input type="checkbox" checked={formData.is_hostel_resident} 
                                                onChange={(e) => setFormData({...formData, is_hostel_resident: e.target.checked})} />
                                            Hostel Resident
                                        </label>
                                    </div>
                                </>
                            )}

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" disabled={loading}>
                                    {loading ? 'Creating...' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Edit User</h3>
                        <form onSubmit={handleUpdateUser}>
                            <div className="form-group">
                                <label>Username *</label>
                                <input type="text" required value={formData.username} 
                                    onChange={(e) => setFormData({...formData, username: e.target.value})} />
                            </div>
                            <div className="form-group">
                                <label>Role *</label>
                                <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            {formData.role === 'student' && (
                                <>
                                    <div className="form-group">
                                        <label>Name</label>
                                        <input type="text" value={formData.name} 
                                            onChange={(e) => setFormData({...formData, name: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>Roll No</label>
                                        <input type="text" value={formData.roll_no} 
                                            onChange={(e) => setFormData({...formData, roll_no: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>Year</label>
                                        <select value={formData.year} onChange={(e) => setFormData({...formData, year: e.target.value})}>
                                            <option value="FE">FE</option>
                                            <option value="SE">SE</option>
                                            <option value="TE">TE</option>
                                            <option value="BE">BE</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Branch</label>
                                        <input type="text" value={formData.branch} 
                                            onChange={(e) => setFormData({...formData, branch: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>
                                            <input type="checkbox" checked={formData.is_hostel_resident} 
                                                onChange={(e) => setFormData({...formData, is_hostel_resident: e.target.checked})} />
                                            Hostel Resident
                                        </label>
                                    </div>
                                </>
                            )}

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowEditModal(false)}>Cancel</button>
                                <button type="submit" disabled={loading}>
                                    {loading ? 'Updating...' : 'Update User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Password Reset Modal */}
            {showPasswordModal && (
                <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Reset Password for {selectedUser?.username}</h3>
                        <form onSubmit={handleResetPassword}>
                            <div className="form-group">
                                <label>New Password *</label>
                                <input type="password" required value={newPassword} 
                                    onChange={(e) => setNewPassword(e.target.value)} />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                                <button type="submit" disabled={loading}>
                                    {loading ? 'Resetting...' : 'Reset Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserManagement;
