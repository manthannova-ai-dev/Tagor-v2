const { AttendanceSession, User } = require('./src/models');
const axios = require('axios');

const API_URL = 'http://localhost:5001/api/attendance/iot';
const DEVICE_ID = 'IOT-TEST-DEVICE-001';

async function testIoT() {
    try {
        console.log(`1. Checking IoT status for ${DEVICE_ID} (Expect: Inactive)...`);
        let res = await axios.get(`${API_URL}/${DEVICE_ID}`);
        console.log('Response:', res.data);

        console.log('\n2. Creating a dummy ACTIVE session for this device...');
        // We need a user ID for the creator. Let's grab the first admin or teacher.
        const user = await User.findOne();
        if (!user) {
            console.error('No users found to create session.');
            return;
        }

        const session = await AttendanceSession.create({
            creator_id: user.id,
            session_type: 'lecture',
            topic: 'IoT Test Class',
            device_id: DEVICE_ID,
            is_active: true,
            radius_meters: 100
        });
        console.log(`Session Created: ${session.id}`);

        console.log(`\n3. Checking IoT status for ${DEVICE_ID} (Expect: Active + QR Data)...`);
        res = await axios.get(`${API_URL}/${DEVICE_ID}`);
        console.log('Response:', res.data);

        if (res.data.active && res.data.qr_data === session.id) {
            console.log('\nSUCCESS: IoT Device received the correct Session ID!');
        } else {
            console.log('\nFAILURE: IoT Device did not receive the correct data.');
        }

        console.log('\n4. Cleaning up (Deleting test session)...');
        await session.destroy();
        
        console.log(`\n5. Final Check (Expect: Inactive)...`);
        res = await axios.get(`${API_URL}/${DEVICE_ID}`);
        console.log('Response:', res.data);

    } catch (error) {
        console.error('Error during test:', error.message);
        if (error.response) console.error('Response data:', error.response.data);
    }
}

testIoT();
