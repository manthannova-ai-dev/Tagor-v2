const axios = require('axios');

const BASE_URL = 'http://localhost:5001/api';

async function runTest() {
    console.log('--- Starting System Verification ---');

    try {
        // 1. Login Teacher
        console.log('1. Logging in Teacher...');
        const teacherRes = await axios.post(`${BASE_URL}/auth/login`, {
            username: 'teacher1',
            password: 'password123'
        });
        const teacherToken = teacherRes.data.token;
        console.log('   [SUCCESS] Teacher Logged In', teacherToken.substring(0, 10) + '...');

        // 2. Create Session
        console.log('2. Creating Attendance Session...');
        const sessionRes = await axios.post(`${BASE_URL}/attendance/session`, {
            session_type: 'lecture',
            topic: 'Test Lecture',
            location_lat: 18.5204,
            location_lng: 73.8567,
            radius_meters: 1000
        }, {
            headers: { Authorization: `Bearer ${teacherToken}` }
        });
        const sessionId = sessionRes.data.id;
        console.log(`   [SUCCESS] Session Created: ${sessionId}`);

        // 3. Login Student
        console.log('3. Logging in Student...');
        const studentRes = await axios.post(`${BASE_URL}/auth/login`, {
            username: 'student1',
            password: 'password123'
        });
        const studentToken = studentRes.data.token;
        console.log('   [SUCCESS] Student Logged In');

        // 4. Mark Attendance
        console.log('4. Marking Attendance...');
        // We expect this to either succeed OR trigger the auto-fix (which returns 200 OK with a message)
        // If it returns 200, we should log the message.
        const markRes = await axios.post(`${BASE_URL}/attendance/mark`, {
            session_id: sessionId,
            lat: 18.5204,
            lng: 73.8567
        }, {
            headers: { Authorization: `Bearer ${studentToken}` }
        });

        console.log('   [SUCCESS] Mark Response:', markRes.data.message);

        // If the message says "Student profile created", we need to mark AGAIN to actually be present.
        if (markRes.data.message.includes('Student profile created')) {
            console.log('   [INFO] Auto-fix triggered. Marking again...');
            await axios.post(`${BASE_URL}/attendance/mark`, {
                session_id: sessionId,
                lat: 18.5204,
                lng: 73.8567
            }, {
                headers: { Authorization: `Bearer ${studentToken}` }
            });
            console.log('   [SUCCESS] Attendance Marked (Second Attempt)');
        }

        // 5. Verify History
        console.log('5. Verifying Student History...');
        const historyRes = await axios.get(`${BASE_URL}/attendance/student/history`, {
            headers: { Authorization: `Bearer ${studentToken}` }
        });
        const record = historyRes.data.find(r => r.session_id === sessionId);

        if (record && record.status === 'present') {
            console.log('   [SUCCESS] Record found in history as PRESENT');
        } else {
            throw new Error('Attendance record not found or incorrect status: ' + JSON.stringify(historyRes.data));
        }

        console.log('\n--- TESTPASSED: System is Operational ---');

    } catch (error) {
        console.error('\n[FAILED] System Verification Failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
    }
}

runTest();
