const { User, Student } = require('./src/models');

async function findManthan() {
    try {
        console.log("Searching for 'manthan' in Users...");
        const users = await User.findAll({
            where: {
                username: 'manthan'
            }
        });
        
        if (users.length > 0) {
            console.log("Found User 'manthan':", JSON.stringify(users, null, 2));
        } else {
            console.log("User 'manthan' not found.");
        }

        console.log("\nSearching for 'manthan' in Students...");
        const students = await Student.findAll({
            where: {
                name: 'manthan' // Or partial match if needed, but let's try exact first
            },
            include: [User]
        });

        if (students.length > 0) {
            console.log("Found Student 'manthan':", JSON.stringify(students, null, 2));
        } else {
             // Try partial search
             const allStudents = await Student.findAll({ include: [User] });
             const partialMatches = allStudents.filter(s => s.name.toLowerCase().includes('manthan'));
             if (partialMatches.length > 0) {
                 console.log("Found partial matches in Students:", JSON.stringify(partialMatches, null, 2));
             } else {
                 console.log("Student 'manthan' not found.");
             }
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

findManthan();
