import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getApiUrl } from '../config';
import './Register.css';

function Register() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [role, setRole] = useState('student');
    const [registrationCode, setRegistrationCode] = useState('');
    const [codeVerified, setCodeVerified] = useState(false);
    
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        roll_no: '',
        year: 'FE',
        branch: '',
        employee_id: '',
        department: ''
    });
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration/verify-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: registrationCode, role })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                setCodeVerified(true);
                setStep(2);
            } else {
                setError(data.error || 'Invalid registration code');
            }
        } catch (error) {
            setError('Failed to verify code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        
        setLoading(true);
        
        try {
            const apiUrl = getApiUrl();
            const response = await fetch(`${apiUrl}/api/registration/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    role,
                    registration_code: registrationCode
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                setStep(3);
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (error) {
            setError('Failed to submit registration. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="register-container">
            <div className="register-card glass-panel">
                <h1>Register - Tagor Attendance</h1>
                
                {step === 1 && (
                    <form onSubmit={handleVerifyCode}>
                        <h3>Step 1: Verify Registration Code</h3>
                        
                        <div className="form-group">
                            <label>I am a:</label>
                            <select value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="student">Student</option>
                                <option value="teacher">Teacher</option>
                            </select>
                        </div>
                        
                        <div className="form-group">
                            <label>Registration Code *</label>
                            <input
                                type="text"
                                value={registrationCode}
                                onChange={(e) => setRegistrationCode(e.target.value.toUpperCase())}
                                placeholder="Enter your registration code"
                                required
                            />
                            <small>Ask your administrator for a registration code</small>
                        </div>
                        
                        {error && <div className="error-message">{error}</div>}
                        
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify Code'}
                        </button>
                        
                        <div className="login-link">
                            Already have an account? <Link to="/login">Login</Link>
                        </div>
                    </form>
                )}
                
                {step === 2 && (
                    <form onSubmit={handleSubmit}>
                        <h3>Step 2: Fill Your Details</h3>
                        
                        <div className="form-group">
                            <label>Username *</label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Email *</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="your.email@college.edu"
                                required
                            />
                            <small>Use your institutional email if available</small>
                        </div>
                        
                        <div className="form-group">
                            <label>Full Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Password *</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                minLength={6}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Confirm Password *</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                minLength={6}
                                required
                            />
                        </div>
                        
                        {role === 'student' && (
                            <>
                                <div className="form-group">
                                    <label>Roll Number *</label>
                                    <input
                                        type="text"
                                        name="roll_no"
                                        value={formData.roll_no}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                
                                <div className="form-group">
                                    <label>Year *</label>
                                    <select name="year" value={formData.year} onChange={handleChange} required>
                                        <option value="FE">First Year (FE)</option>
                                        <option value="SE">Second Year (SE)</option>
                                        <option value="TE">Third Year (TE)</option>
                                        <option value="BE">Fourth Year (BE)</option>
                                    </select>
                                </div>
                                
                                <div className="form-group">
                                    <label>Branch *</label>
                                    <input
                                        type="text"
                                        name="branch"
                                        value={formData.branch}
                                        onChange={handleChange}
                                        placeholder="e.g., Computer Science"
                                        required
                                    />
                                </div>
                            </>
                        )}
                        
                        {role === 'teacher' && (
                            <>
                                <div className="form-group">
                                    <label>Employee ID *</label>
                                    <input
                                        type="text"
                                        name="employee_id"
                                        value={formData.employee_id}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                
                                <div className="form-group">
                                    <label>Department *</label>
                                    <input
                                        type="text"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        placeholder="e.g., Computer Science"
                                        required
                                    />
                                </div>
                            </>
                        )}
                        
                        {error && <div className="error-message">{error}</div>}
                        
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Registration'}
                        </button>
                        
                        <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                            Back
                        </button>
                    </form>
                )}
                
                {step === 3 && (
                    <div className="success-message">
                        <div className="success-icon">✓</div>
                        <h3>Registration Submitted!</h3>
                        <p>Thank you for registering with Tagor Attendance System.</p>
                        <p>Your registration request has been sent to the administrator for approval.</p>
                        <p className="highlight">You will be notified once your account is approved.</p>
                        <button onClick={() => navigate('/login')} className="btn-primary">
                            Go to Login
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Register;
