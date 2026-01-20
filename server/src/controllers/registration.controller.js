const { User, Student, sequelize } = require('../models');
const RegistrationRequest = require('../models/RegistrationRequest');
const RegistrationCode = require('../models/RegistrationCode');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Verify registration code
exports.verifyCode = async (req, res) => {
    try {
        const { code, role } = req.body;
        
        const regCode = await RegistrationCode.findOne({
            where: { 
                code,
                role,
                is_used: false
            }
        });
        
        if (!regCode) {
            return res.status(400).json({ error: 'Invalid or already used registration code' });
        }
        
        // Check expiration
        if (regCode.expires_at && new Date() > new Date(regCode.expires_at)) {
            return res.status(400).json({ error: 'Registration code has expired' });
        }
        
        res.json({ 
            valid: true,
            message: 'Registration code verified successfully',
            batch: regCode.batch
        });
        
    } catch (error) {
        console.error('Code verification error:', error);
        res.status(500).json({ error: 'Failed to verify registration code' });
    }
};

// Submit registration request
exports.register = async (req, res) => {
    try {
        const {
            username, email, password, role, registration_code,
            roll_no, name, year, branch, is_hostel_resident,
            employee_id, department
        } = req.body;
        
        // Verify registration code
        const regCode = await RegistrationCode.findOne({
            where: { 
                code: registration_code,
                role,
                is_used: false
            }
        });
        
        if (!regCode) {
            return res.status(400).json({ error: 'Invalid registration code' });
        }
        
        // Check if username/email already exists
        const existingUser = await User.findOne({
            where: { username }
        });
        
        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        
        const existingRequest = await RegistrationRequest.findOne({
            where: { username }
        });
        
        if (existingRequest) {
            return res.status(400).json({ 
                error: 'Registration request already submitted. Waiting for admin approval.' 
            });
        }
        
        // Hash password
        const password_hash = await bcrypt.hash(password, 10);
        
        // Generate email verification token
        const verification_token = crypto.randomBytes(32).toString('hex');
        
        // Create registration request
        const request = await RegistrationRequest.create({
            username,
            email,
            password_hash,
            role,
            roll_no: role === 'student' ? roll_no : null,
            name,
            year: role === 'student' ? year : null,
            branch: role === 'student' ? branch : null,
            is_hostel_resident: role === 'student' ? (is_hostel_resident || false) : false,
            employee_id: role === 'teacher' ? employee_id : null,
            department: role === 'teacher' ? department : null,
            registration_code,
            verification_token,
            email_verified: true, // Auto-verify for now (email setup optional)
            status: 'pending'
        });
        
        // Mark code as used
        await regCode.update({
            is_used: true,
            used_by: username
        });
        
        res.status(201).json({
            message: 'Registration request submitted successfully',
            next_step: 'Your request is pending admin approval. You will be notified once approved.',
            request_id: request.id
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed: ' + error.message });
    }
};

// Verify email (optional, for future email integration)
exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;
        
        const request = await RegistrationRequest.findOne({
            where: { verification_token: token }
        });
        
        if (!request) {
            return res.status(400).send('Invalid verification link');
        }
        
        await request.update({
            email_verified: true,
            verification_token: null
        });
        
        res.send(`
            <html>
                <body style="font-family: Arial; text-align: center; padding: 50px;">
                    <h1>✓ Email Verified!</h1>
                    <p>Your email has been verified successfully.</p>
                    <p>An admin will review your registration request soon.</p>
                    <p>You will receive a notification once approved.</p>
                </body>
            </html>
        `);
        
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).send('Verification failed');
    }
};

// Get all pending requests (Admin only)
exports.getPendingRequests = async (req, res) => {
    try {
        const { status } = req.query;
        const whereClause = status ? { status } : { status: 'pending' };
        
        const requests = await RegistrationRequest.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']]
        });
        
        res.json(requests);
        
    } catch (error) {
        console.error('Error fetching requests:', error);
        res.status(500).json({ error: 'Failed to fetch requests' });
    }
};

// Approve registration request (Admin only)
exports.approveRequest = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { admin_notes } = req.body;
        const adminId = req.user?.id || req.user?.userId || 1;
        
        const request = await RegistrationRequest.findByPk(id);
        
        if (!request) {
            await t.rollback();
            return res.status(404).json({ error: 'Request not found' });
        }
        
        if (request.status !== 'pending') {
            await t.rollback();
            return res.status(400).json({ error: 'Request already processed' });
        }
        
        // Create user
        const user = await User.create({
            username: request.username,
            password_hash: request.password_hash,
            role: request.role
        }, { transaction: t });
        
        // Create student profile
        if (request.role === 'student') {
            await Student.create({
                user_id: user.id,
                name: request.name,
                roll_no: request.roll_no,
                year: request.year || 'FE',
                branch: request.branch || 'N/A',
                is_hostel_resident: request.is_hostel_resident || false
            }, { transaction: t });
        }
        
        // Update request status
        await request.update({
            status: 'approved',
            admin_notes,
            reviewed_by: adminId,
            reviewed_at: new Date()
        }, { transaction: t });
        
        await t.commit();
        
        res.json({ 
            message: 'Registration approved successfully',
            user_id: user.id
        });
        
    } catch (error) {
        await t.rollback();
        console.error('Approval error:', error);
        res.status(500).json({ error: 'Failed to approve request: ' + error.message });
    }
};

// Reject registration request (Admin only)
exports.rejectRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { admin_notes, reason } = req.body;
        const adminId = req.user?.id || req.user?.userId || 1;
        
        const request = await RegistrationRequest.findByPk(id);
        
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }
        
        if (request.status !== 'pending') {
            return res.status(400).json({ error: 'Request already processed' });
        }
        
        await request.update({
            status: 'rejected',
            admin_notes: admin_notes || reason,
            reviewed_by: adminId,
            reviewed_at: new Date()
        });
        
        res.json({ message: 'Registration rejected' });
        
    } catch (error) {
        console.error('Rejection error:', error);
        res.status(500).json({ error: 'Failed to reject request' });
    }
};
