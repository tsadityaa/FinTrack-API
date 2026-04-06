/**
 * Seed script — populates the database with demo users and financial records.
 * Run with: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const FinancialRecord = require('../models/FinancialRecord');
const config = require('../config');

const users = [
    {
        name: 'Admin User',
        email: 'admin@fintrack.com',
        password: 'admin123',
        role: 'admin',
        isActive: true,
    },
    {
        name: 'Analyst User',
        email: 'analyst@fintrack.com',
        password: 'analyst123',
        role: 'analyst',
        isActive: true,
    },
    {
        name: 'Viewer User',
        email: 'viewer@fintrack.com',
        password: 'viewer123',
        role: 'viewer',
        isActive: true,
    },
];

const generateRecords = (adminId) => {
    const categories = {
        income: ['Salary', 'Freelance', 'Investments', 'Rental Income', 'Bonus'],
        expense: ['Groceries', 'Rent', 'Utilities', 'Transportation', 'Entertainment', 'Healthcare', 'Education', 'Dining Out'],
    };

    const records = [];
    const now = new Date();

    // Generate records spread across the last 12 months
    for (let monthOffset = 0; monthOffset < 12; monthOffset++) {
        const recordDate = new Date(now);
        recordDate.setMonth(recordDate.getMonth() - monthOffset);

        // 1-2 income records per month
        const incomeCount = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < incomeCount; i++) {
            const cat = categories.income[Math.floor(Math.random() * categories.income.length)];
            recordDate.setDate(Math.floor(Math.random() * 28) + 1);
            records.push({
                type: 'income',
                amount: parseFloat((Math.random() * 5000 + 1000).toFixed(2)),
                category: cat,
                date: new Date(recordDate),
                description: `${cat} payment for ${recordDate.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
                createdBy: adminId,
            });
        }

        // 2-4 expense records per month
        const expenseCount = Math.floor(Math.random() * 3) + 2;
        for (let i = 0; i < expenseCount; i++) {
            const cat = categories.expense[Math.floor(Math.random() * categories.expense.length)];
            recordDate.setDate(Math.floor(Math.random() * 28) + 1);
            records.push({
                type: 'expense',
                amount: parseFloat((Math.random() * 1500 + 50).toFixed(2)),
                category: cat,
                date: new Date(recordDate),
                description: `${cat} expense for ${recordDate.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
                createdBy: adminId,
            });
        }
    }

    return records;
};

const seed = async () => {
    try {
        await mongoose.connect(config.mongoUri);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await FinancialRecord.deleteMany({});
        console.log('Cleared existing data');

        // Create users
        const createdUsers = await User.create(users);
        const adminUser = createdUsers.find((u) => u.role === 'admin');
        console.log(`Created ${createdUsers.length} users`);

        // Create financial records
        const records = generateRecords(adminUser._id);
        await FinancialRecord.insertMany(records);
        console.log(`Created ${records.length} financial records`);

        // Print summary
        console.log('\n--- Seed Summary ---');
        console.log('Users:');
        createdUsers.forEach((u) => {
            console.log(`  ${u.role.padEnd(8)} → ${u.email} / password: ${users.find((su) => su.email === u.email).password}`);
        });
        console.log(`\nFinancial Records: ${records.length}`);
        console.log('-------------------\n');

        await mongoose.disconnect();
        console.log('Seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error.message);
        process.exit(1);
    }
};

seed();
