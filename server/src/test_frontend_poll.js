const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testFrontendFlow() {
    try {
        // 1. Login as teacher1
        console.log('Logging in as teacher1...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'teacher1',
            password: 'password123' // Assuming default password, need to check seed
        });
        const token = loginRes.data.token;
        console.log('Login successful. Token obtained.');

        // 2. Get Active Session
        console.log('Fetching active session...');
        const sessionRes = await axios.get(`${API_URL}/attendance/session/active`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const activeSession = sessionRes.data;
        
        if (!activeSession) {
            console.log('No active session found.');
            return;
        }
        console.log(`Active Session found: ${activeSession.id} (Topic: ${activeSession.topic})`);

        // 3. Fetch Records
        console.log(`Fetching records for session ${activeSession.id}...`);
        const recordsRes = await axios.get(`${API_URL}/attendance/session/${activeSession.id}/records`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        const records = recordsRes.data;
        console.log(`Records found: ${records.length}`);
        if (records.length > 0) {
            console.log('First record:', records[0]);
        } else {
            console.log('List is empty.');
        }

    } catch (error) {
        console.error('Error:', error.message);
        if (error.code) console.error('Code:', error.code);
        if (error.response) console.error('Response:', error.response.data);
    }
}

testFrontendFlow();
