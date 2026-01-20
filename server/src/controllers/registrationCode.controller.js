const RegistrationCode = require('../models/RegistrationCode');
const crypto = require('crypto');

// Generate registration codes (Admin only)
exports.generateCodes = async (req, res) => {
    try {
        const { role, count, batch, expires_in_days } = req.body;
        const adminId = req.user?.id || req.user?.userId || 1;
        
        if (!role || !count) {
            return res.status(400).json({ error: 'Role and count are required' });
        }
        
        const codes = [];
        const expiresAt = expires_in_days && expires_in_days > 0
            ? new Date(Date.now() + expires_in_days * 24 * 60 * 60 * 1000)
            : null;
        
        for (let i = 0; i < count; i++) {
            const code = crypto.randomBytes(4).toString('hex').toUpperCase();
            
            codes.push({
                code,
                role,
                batch: batch || null,
                expires_at: expiresAt,
                created_by: adminId
            });
        }
        
        const createdCodes = await RegistrationCode.bulkCreate(codes);
        
        res.status(201).json({
            message: `${count} registration codes generated successfully`,
            codes: createdCodes.map(c => ({
                id: c.id,
                code: c.code,
                role: c.role,
                batch: c.batch,
                expires_at: c.expires_at
            }))
        });
        
    } catch (error) {
        console.error('Code generation error:', error);
        res.status(500).json({ error: 'Failed to generate codes: ' + error.message });
    }
};

// Get all codes (Admin only)
exports.getAllCodes = async (req, res) => {
    try {
        const codes = await RegistrationCode.findAll({
            order: [['createdAt', 'DESC']]
        });
        
        res.json(codes);
        
    } catch (error) {
        console.error('Error fetching codes:', error);
        res.status(500).json({ error: 'Failed to fetch codes' });
    }
};

// Delete code (Admin only)
exports.deleteCode = async (req, res) => {
    try {
        const { id } = req.params;
        
        const code = await RegistrationCode.findByPk(id);
        
        if (!code) {
            return res.status(404).json({ error: 'Code not found' });
        }
        
        if (code.is_used) {
            return res.status(400).json({ 
                error: 'Cannot delete used code' 
            });
        }
        
        await code.destroy();
        
        res.json({ message: 'Code deleted successfully' });
        
    } catch (error) {
        console.error('Code deletion error:', error);
        res.status(500).json({ error: 'Failed to delete code' });
    }
};
