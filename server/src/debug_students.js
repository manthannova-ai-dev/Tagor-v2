const { Student } = require('./models');

async function list() {
    const students = await Student.findAll();
    console.log(JSON.stringify(students, null, 2));
}

list();
