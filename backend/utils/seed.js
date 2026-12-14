require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Supply = require('../models/Supply');
const Request = require('../models/Request');
const { defaultSupplies } = require('./seedData');

const seedDatabase = async () => {
  await connectDB();

  const existingSupplies = await Supply.countDocuments();
  let supplies = [];
  if (existingSupplies === 0) {
    supplies = await Supply.insertMany(defaultSupplies);
    console.log(`Seeded ${supplies.length} office supplies.`);
  } else {
    supplies = await Supply.find();
    console.log(`Supplies collection already has ${existingSupplies} items.`);
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@officeease.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const employeeEmail = process.env.SEED_EMPLOYEE_EMAIL || 'alex.morgan@officeease.com';
  const employeePassword = process.env.SEED_EMPLOYEE_PASSWORD || 'Employee@123';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Elena Vance',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      department: 'Operations',
    });
    console.log(`Created admin account: ${adminEmail}`);
  }

  let employee1 = await User.findOne({ email: employeeEmail });
  if (!employee1) {
    employee1 = await User.create({
      name: 'Alex Morgan',
      email: employeeEmail,
      password: employeePassword,
      role: 'employee',
      department: 'Product Engineering',
    });
    console.log(`Created employee account: ${employeeEmail}`);
  }

  let employee2 = await User.findOne({ email: 'priya.sharma@officeease.com' });
  if (!employee2) {
    employee2 = await User.create({
      name: 'Priya Sharma',
      email: 'priya.sharma@officeease.com',
      password: employeePassword,
      role: 'employee',
      department: 'People & Design',
    });
    console.log('Created employee account: priya.sharma@officeease.com');
  }

  const existingRequests = await Request.countDocuments();
  if (existingRequests === 0 && supplies.length >= 6) {
    await Request.insertMany([
      {
        employeeId: employee1._id,
        supplyId: supplies[0]._id,
        quantity: 2,
        priority: 'Medium',
        reason: 'Onboarding kit restock for two new engineering hires joining Monday.',
        status: 'Approved',
        adminRemarks: 'Approved. Ready for pickup at Supply Room B.',
      },
      {
        employeeId: employee1._id,
        supplyId: supplies[1]._id,
        quantity: 3,
        priority: 'Low',
        reason: 'Sprint planning and architecture sketching notebooks for the squad.',
        status: 'Fulfilled',
        adminRemarks: 'Delivered to 4th floor engineering bay.',
      },
      {
        employeeId: employee1._id,
        supplyId: supplies[6]._id,
        quantity: 1,
        priority: 'High',
        reason: '4th-floor shared printer is showing low toner warning before client review.',
        status: 'Pending',
        adminRemarks: '',
      },
      {
        employeeId: employee2._id,
        supplyId: supplies[5]._id,
        quantity: 2,
        priority: 'High',
        reason: 'Design workshop scheduled tomorrow morning in Conference Room C.',
        status: 'Pending',
        adminRemarks: '',
      },
      {
        employeeId: employee2._id,
        supplyId: supplies[4]._id,
        quantity: 2,
        priority: 'Medium',
        reason: 'Organizing Q4 vendor contracts and signed NDAs.',
        status: 'Rejected',
        adminRemarks: 'Extra folders are currently available in Cabinet 2; please check there first.',
      },
    ]);
    console.log('Seeded 5 sample supply requests.');
  }

  await mongoose.connection.close();
  console.log('Database seeding completed.');
};

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
