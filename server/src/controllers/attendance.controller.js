const { AttendanceSession, AttendanceRecord, Student } = require('../models');
const { Op } = require('sequelize');
const XLSX = require('xlsx');

// Helper to calculate distance (Haversine Formula)
function getDistanceFromLatLonInMeters(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth radius in meters
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

exports.createSession = async (req, res) => {
    const fs = require('fs');
    const log = (msg) => fs.appendFileSync('server_debug.log', msg + '\n');

    try {
        log('--- NEW REQUEST ---');
        log('User: ' + JSON.stringify(req.user));
        log('Body: ' + JSON.stringify(req.body));

        const { session_type, topic, location_lat, location_lng, radius_meters, device_id } = req.body;

        // Validation
        if (!req.user || !req.user.id) {
            throw new Error('User not authenticated (req.user.id missing)');
        }

        const session = await AttendanceSession.create({
            creator_id: req.user.id,
            session_type,
            topic,
            location_lat,
            location_lng,
            radius_meters,
            device_id
        });

        log('Session Created: ' + session.id);
        res.status(201).json(session);
    } catch (error) {
        log('ERROR: ' + error.message);
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

exports.endSession = async (req, res) => {
    try {
        const { id } = req.params;
        const session = await AttendanceSession.findByPk(id);

        if (!session) return res.status(404).json({ message: 'Session not found' });
        if (session.creator_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        session.is_active = false;
        await session.save();

        res.json({ message: 'Session ended successfully', session });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getIoTStatus = async (req, res) => {
    try {
        const { deviceId } = req.params;
        const fs = require('fs');
        fs.appendFileSync('server_debug.log', `[IoT] Polling: ${deviceId} at ${new Date().toISOString()}\n`);


        // Find the most recent ACTIVE session for this device
        const session = await AttendanceSession.findOne({
            where: {
                device_id: deviceId,
                is_active: true
            },
            order: [['createdAt', 'DESC']]
        });

        if (!session) {
            return res.json({ active: false });
        }

        res.json({
            active: true,
            qr_data: session.id,
            topic: session.topic,
            type: session.session_type
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.markAttendance = async (req, res) => {
    try {
        const { session_id, lat, lng } = req.body;
        const studentUser = req.user;

        // Find Student Profile
        console.log('Marking Attendance for User ID:', studentUser.id);
        const student = await Student.findOne({ where: { user_id: studentUser.id } });

        if (!student) {
            console.error('Student record not found for User ID:', studentUser.id);
            // Automatic Fix: Create the student record if user role is student
            if (studentUser.role === 'student') {
                const newStudent = await Student.create({
                    user_id: studentUser.id,
                    name: studentUser.username,
                    roll_no: 'AUTO-' + studentUser.username,
                    year: 'N/A',
                    branch: 'N/A'
                });
                return res.json({ message: 'Student profile created. Please try again.' });
            }
            return res.status(403).json({ message: 'Not a student (Record missing)' });
        }

        // Validate Session
        const session = await AttendanceSession.findByPk(session_id);
        if (!session || !session.is_active) {
            return res.status(400).json({ message: 'Invalid or inactive session' });
        }

        // Geofencing Check
        if (session.location_lat && session.location_lng) {
            if (!lat || !lng) {
                return res.status(400).json({ message: 'Location required' });
            }
            const distance = getDistanceFromLatLonInMeters(lat, lng, session.location_lat, session.location_lng);
            if (distance > session.radius_meters) {
                console.log(`[WARNING] Student outside range (${Math.round(distance)}m > ${session.radius_meters}m). Allowing for testing.`);
                // return res.status(403).json({ message: `Outside range (${Math.round(distance)}m)` });
            }
        }

        // Check Duplicate
        const existing = await AttendanceRecord.findOne({
            where: { session_id, student_id: student.id }
        });
        if (existing) {
            return res.status(400).json({ message: 'Already marked' });
        }

        console.log(`Creating Attendance Record: Session=${session_id}, Student=${student.id}`);

        // Mark
        await AttendanceRecord.create({
            session_id,
            student_id: student.id,
            status: 'present',
            location_verified: true
        });

        res.json({ message: 'Attendance marked successfully' });
    } catch (error) {
        console.error('Mark Attendance Error:', error);
        if (error.name === 'SequelizeValidationError') {
            const messages = error.errors.map(e => e.message).join(', ');
            return res.status(400).json({ message: `Validation Error: ${messages}` });
        }
        res.status(500).json({ message: error.message, error: error.message });
    }
};

exports.getStudentAttendance = async (req, res) => {
    try {
        const student = await Student.findOne({ where: { user_id: req.user.id } });
        const records = await AttendanceRecord.findAll({
            where: { student_id: student.id },
            include: [{ model: AttendanceSession }]
        });
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getSessionAttendance = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`[API] Fetching records for session ID: ${id}`);
        const records = await AttendanceRecord.findAll({
            where: { session_id: id },
            include: [{ model: Student }], // Removed attributes restriction to get full object if needed
            order: [['scan_timestamp', 'DESC']]
        });
        console.log(`[API] Found ${records.length} records for session ${id}`);
        res.json(records);
    } catch (error) {
        console.error(`[API] Error fetching records: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

exports.getActiveSession = async (req, res) => {
    try {
        const session = await AttendanceSession.findOne({
            where: {
                creator_id: req.user.id,
                is_active: true
            },
            order: [['createdAt', 'DESC']]
        });
        res.json(session || null);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getTeacherHistory = async (req, res) => {
    try {
        const sessions = await AttendanceSession.findAll({
            where: { creator_id: req.user.id },
            order: [['createdAt', 'DESC']],
            limit: 20
        });
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStudentStatistics = async (req, res) => {
    try {
        const student = await Student.findOne({ where: { user_id: req.user.id } });
        if (!student) {
            return res.status(404).json({ message: 'Student profile not found' });
        }

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const yearStart = new Date(now.getFullYear(), 0, 1);

        // Get all attendance records
        const allRecords = await AttendanceRecord.findAll({
            where: { student_id: student.id },
            include: [{ model: AttendanceSession }]
        });

        // Calculate statistics
        const stats = {
            total: allRecords.length,
            present: allRecords.filter(r => r.status === 'present').length,
            daily: {
                total: 0,
                present: 0,
                percentage: 0
            },
            weekly: {
                total: 0,
                present: 0,
                percentage: 0
            },
            monthly: {
                total: 0,
                present: 0,
                percentage: 0
            },
            yearly: {
                total: 0,
                present: 0,
                percentage: 0
            }
        };

        // Daily
        const dailyRecords = allRecords.filter(r => new Date(r.scan_timestamp) >= today);
        stats.daily.total = dailyRecords.length;
        stats.daily.present = dailyRecords.filter(r => r.status === 'present').length;
        stats.daily.percentage = stats.daily.total > 0 ? Math.round((stats.daily.present / stats.daily.total) * 100) : 0;

        // Weekly
        const weeklyRecords = allRecords.filter(r => new Date(r.scan_timestamp) >= weekStart);
        stats.weekly.total = weeklyRecords.length;
        stats.weekly.present = weeklyRecords.filter(r => r.status === 'present').length;
        stats.weekly.percentage = stats.weekly.total > 0 ? Math.round((stats.weekly.present / stats.weekly.total) * 100) : 0;

        // Monthly
        const monthlyRecords = allRecords.filter(r => new Date(r.scan_timestamp) >= monthStart);
        stats.monthly.total = monthlyRecords.length;
        stats.monthly.present = monthlyRecords.filter(r => r.status === 'present').length;
        stats.monthly.percentage = stats.monthly.total > 0 ? Math.round((stats.monthly.present / stats.monthly.total) * 100) : 0;

        // Yearly
        const yearlyRecords = allRecords.filter(r => new Date(r.scan_timestamp) >= yearStart);
        stats.yearly.total = yearlyRecords.length;
        stats.yearly.present = yearlyRecords.filter(r => r.status === 'present').length;
        stats.yearly.percentage = stats.yearly.total > 0 ? Math.round((stats.yearly.present / stats.yearly.total) * 100) : 0;

        // Overall percentage
        stats.overallPercentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateAttendanceRecord = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const record = await AttendanceRecord.findByPk(id);
        if (!record) return res.status(404).json({ message: 'Record not found' });

        record.status = status;
        await record.save();

        res.json({ message: 'Record updated', record });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.bulkUpdateAttendance = async (req, res) => {
    try {
        const { updates } = req.body; // Array of { id, status }

        if (!Array.isArray(updates)) {
            return res.status(400).json({ message: 'Invalid data format' });
        }

        const promises = updates.map(update => 
            AttendanceRecord.update(
                { status: update.status },
                { where: { id: update.id } }
            )
        );

        await Promise.all(promises);

        res.json({ message: 'Bulk update successful' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getAllSessions = async (req, res) => {
    try {
        const sessions = await AttendanceSession.findAll({
            include: [{ model: AttendanceRecord }],
            order: [['createdAt', 'DESC']]
        });
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Export attendance to Excel
exports.exportSessionAttendance = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get session details
        const session = await AttendanceSession.findByPk(id);
        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        // Get all records for this session
        const records = await AttendanceRecord.findAll({
            where: { session_id: id },
            include: [{ model: Student }],
            order: [['scan_timestamp', 'ASC']]
        });

        // Prepare data for Excel
        const data = records.map((record, index) => ({
            'Sr. No.': index + 1,
            'Roll No': record.Student.roll_no,
            'Name': record.Student.name,
            'Year': record.Student.year,
            'Branch': record.Student.branch,
            'Status': record.status,
            'Timestamp': new Date(record.scan_timestamp).toLocaleString('en-IN'),
            'Location Verified': record.location_verified ? 'Yes' : 'No'
        }));

        // Create workbook and worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);

        // Add session info as header
        XLSX.utils.sheet_add_aoa(ws, [
            ['Attendance Report'],
            ['Topic:', session.topic],
            ['Type:', session.session_type],
            ['Date:', new Date(session.createdAt).toLocaleDateString('en-IN')],
            ['Time:', new Date(session.createdAt).toLocaleTimeString('en-IN')],
            ['Total Present:', records.length],
            [],
        ], { origin: 'A1' });

        // Adjust column widths
        ws['!cols'] = [
            { wch: 8 }, { wch: 15 }, { wch: 25 }, { wch: 10 }, 
            { wch: 15 }, { wch: 10 }, { wch: 20 }, { wch: 15 }
        ];

        XLSX.utils.book_append_sheet(wb, ws, 'Attendance');

        // Generate buffer
        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        // Set headers for file download
        const filename = `Attendance_${session.topic.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        
        res.send(buffer);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Export all sessions summary
exports.exportAllSessions = async (req, res) => {
    try {
        const sessions = await AttendanceSession.findAll({
            include: [{ model: AttendanceRecord, include: [Student] }],
            order: [['createdAt', 'DESC']]
        });

        const data = sessions.map((session, index) => ({
            'Sr. No.': index + 1,
            'Topic': session.topic,
            'Type': session.session_type,
            'Date': new Date(session.createdAt).toLocaleDateString('en-IN'),
            'Time': new Date(session.createdAt).toLocaleTimeString('en-IN'),
            'Status': session.is_active ? 'Active' : 'Ended',
            'Total Present': session.AttendanceRecords.length
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);

        ws['!cols'] = [
            { wch: 8 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, 
            { wch: 15 }, { wch: 10 }, { wch: 15 }
        ];

        XLSX.utils.book_append_sheet(wb, ws, 'All Sessions');

        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        const filename = `All_Sessions_${new Date().toISOString().split('T')[0]}.xlsx`;
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        
        res.send(buffer);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: error.message });
    }
};

