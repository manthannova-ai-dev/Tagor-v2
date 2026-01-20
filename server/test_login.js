// Native fetch used


// Use built-in fetch if available (Node 18+)
const api = 'http://localhost:5001/api/auth';

async function test() {
    try {
        console.log('--- Registering Teacher ---');
        const teacherRes = await fetch(`${api}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'teacher1',
                password: 'password123',
                role: 'teacher',
                name: 'Mr. Teacher'
            })
        });
        const teacherData = await teacherRes.json();
        console.log('Teacher Register Status:', teacherRes.status);
        console.log('Teacher Register Body:', teacherData);

        console.log('\n--- Registering Student ---');
        const studentRes = await fetch(`${api}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'student1',
                password: 'password123',
                role: 'student',
                name: 'John Doe',
                roll_no: 'RN-001'
            })
        });
        const studentData = await studentRes.json();
        console.log('Student Register Status:', studentRes.status);
        console.log('Student Register Body:', studentData);

        console.log('\n--- Login Teacher ---');
        const loginRes = await fetch(`${api}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'teacher1',
                password: 'password123'
            })
        });
        // Check if response is ok before parsing JSON to catch non-JSON errors
        if (!loginRes.ok && loginRes.headers.get('content-type')?.indexOf('application/json') === -1) {
            const text = await loginRes.text();
            console.log('Login Failed (Non-JSON):', text);
        } else {
            const loginData = await loginRes.json();
            console.log('Login Status:', loginRes.status);
            console.log('Login Body:', loginData);
        }

    } catch (error) {
        console.error('Test Failed:', error);
    }
}

test();
