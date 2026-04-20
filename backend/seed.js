const bcrypt = require('bcryptjs');
const User = require('./models/userModel');
require('dotenv').config();


setTimeout(async () => {
    try {
        console.log('Seeding initial users...');
        
        const existingAdmin = await User.findUserByUsername('admin');
        if (!existingAdmin) {
            const adminPass = await bcrypt.hash('admin123', 10);
            await User.createUser({
                username: 'admin',
                password: adminPass,
                role: 'admin'
            });
            console.log('Admin user created: admin / admin123');
        }

        const existingUser = await User.findUserByUsername('user1');
        if (!existingUser) {
            const userPass = await bcrypt.hash('user123', 10);
            await User.createUser({
                username: 'user1',
                password: userPass,
                role: 'user'
            });
            console.log('Standard user created: user1 / user123');
        }

        console.log('Seeding complete.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}, 1000);

