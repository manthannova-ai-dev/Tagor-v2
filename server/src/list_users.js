const { User } = require('./models');

async function listUsers() {
    const users = await User.findAll();
    users.forEach(u => {
        console.log(`ID: ${u.id} | Username: ${u.username} | Role: ${u.role}`);
    });
}

listUsers();
