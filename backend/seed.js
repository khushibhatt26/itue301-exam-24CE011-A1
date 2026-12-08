require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    // Clear existing data so re-running seed gives a clean demo state
    await Parcel.deleteMany({});
    await Hub.deleteMany({});
    await Customer.deleteMany({});

    // 1. Seed 3 hubs (at least one with isOperational: false)
    const hubs = await Hub.insertMany([
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Mumbai West Hub',
        city: 'Mumbai',
        pincode: '400001',
        isOperational: true,
      },
      {
        name: 'Surat South Hub',
        city: 'Surat',
        pincode: '395001',
        isOperational: false,
      },
    ]);
    console.log(`Seeded ${hubs.length} hubs (1 non-operational)`);

    // 2. Seed Agent and Customers
    const agentPassword = await bcrypt.hash('agent123', 10);
    const customerPassword = await bcrypt.hash('customer123', 10);
    const rahulPassword = await bcrypt.hash('rahul123', 10);

    const agent = await Customer.create({
      name: 'SwiftParcel Agent',
      email: 'agent@swiftparcel.com',
      password: agentPassword,
      phone: '9876543210',
      role: 'agent',
    });

    const customer = await Customer.create({
      name: 'Khushi Patel',
      email: 'customer@swiftparcel.com',
      password: customerPassword,
      phone: '9876501234',
      role: 'customer',
    });

    const rahul = await Customer.create({
      name: 'Rahul Sharma',
      email: 'rahul@swiftparcel.com',
      password: rahulPassword,
      phone: '9876598765',
      role: 'customer',
    });

    console.log(`Seeded users: ${agent.email}, ${customer.email}, ${rahul.email}`);

    // 3. Seed dummy parcels across all statuses and service types
    const parcels = await Parcel.insertMany([
      {
        trackingId: 'SP1700000001101',
        customerId: customer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Delhi',
        weightKg: 2.5,
        serviceType: 'express',
        charge: Math.round((50 + 20 * 2.5) * 1.5), // 150
        status: 'booked',
      },
      {
        trackingId: 'SP1700000002102',
        customerId: customer._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Bengaluru',
        weightKg: 4,
        serviceType: 'standard',
        charge: Math.round(50 + 20 * 4), // 130
        status: 'in-transit',
      },
      {
        trackingId: 'SP1700000003103',
        customerId: customer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Pune',
        weightKg: 1.5,
        serviceType: 'express',
        charge: Math.round((50 + 20 * 1.5) * 1.5), // 120
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP1700000004104',
        customerId: customer._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Jaipur',
        weightKg: 3,
        serviceType: 'standard',
        charge: Math.round(50 + 20 * 3), // 110
        status: 'delivered',
      },
      {
        trackingId: 'SP1700000005105',
        customerId: customer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Hyderabad',
        weightKg: 5,
        serviceType: 'standard',
        charge: Math.round(50 + 20 * 5), // 150
        status: 'cancelled',
      },
      {
        trackingId: 'SP1700000006106',
        customerId: rahul._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Chennai',
        weightKg: 2,
        serviceType: 'express',
        charge: Math.round((50 + 20 * 2) * 1.5), // 135
        status: 'booked',
      },
    ]);

    console.log(`Seeded ${parcels.length} dummy parcels`);

    await mongoose.connection.close();
    console.log('Seeding complete');
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
