require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../backend/models/User');
const BusinessProfile = require('../backend/models/BusinessProfile');
const Service = require('../backend/models/Service');
const Appointment = require('../backend/models/Appointment');
const QueueEntry = require('../backend/models/QueueEntry');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/queuepro';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      BusinessProfile.deleteMany({}),
      Service.deleteMany({}),
      Appointment.deleteMany({}),
      QueueEntry.deleteMany({})
    ]);
    console.log('🧹 Cleared existing data');

    // Create Owner Users
    const ownerPassword = await bcrypt.hash('demo123', 12);
    const customerPassword = await bcrypt.hash('demo123', 12);

    const owners = await User.insertMany([
      { name: 'Dr. Rajesh Kumar', email: 'owner@demo.com', password: ownerPassword, role: 'owner', phone: '+91 9876543210' },
      { name: 'Priya Sharma', email: 'salon@demo.com', password: ownerPassword, role: 'owner', phone: '+91 9876543211' },
      { name: 'Amit Coaching', email: 'coaching@demo.com', password: ownerPassword, role: 'owner', phone: '+91 9876543212' },
    ]);

    // Create Customer Users
    const customers = await User.insertMany([
      { name: 'Arjun Mehta', email: 'customer@demo.com', password: customerPassword, role: 'customer', phone: '+91 9123456789' },
      { name: 'Sneha Patel', email: 'sneha@demo.com', password: customerPassword, role: 'customer', phone: '+91 9123456790' },
      { name: 'Vikram Singh', email: 'vikram@demo.com', password: customerPassword, role: 'customer', phone: '+91 9123456791' },
      { name: 'Kavya Nair', email: 'kavya@demo.com', password: customerPassword, role: 'customer', phone: '+91 9123456792' },
    ]);

    console.log('👥 Users created');

    // Create Business Profiles
    const clinicBusiness = await BusinessProfile.create({
      owner: owners[0]._id,
      businessName: 'HealthFirst Clinic',
      category: 'Clinic',
      description: 'General physician & health consultations. Trusted healthcare for the whole family.',
      phone: '+91 9876543210',
      email: 'clinic@healthfirst.com',
      address: '12, MG Road, Koramangala, Bengaluru',
      avgServiceTime: 20,
      queueActive: true,
      queuePaused: false,
      workingHours: [
        { day: 'Monday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
        { day: 'Tuesday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
        { day: 'Wednesday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
        { day: 'Thursday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
        { day: 'Friday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
        { day: 'Saturday', isOpen: true, openTime: '09:00', closeTime: '13:00' },
        { day: 'Sunday', isOpen: false, openTime: '09:00', closeTime: '13:00' }
      ]
    });

    const salonBusiness = await BusinessProfile.create({
      owner: owners[1]._id,
      businessName: 'Glamour Studio',
      category: 'Salon',
      description: 'Premium unisex salon offering haircuts, styling, skincare, and more.',
      phone: '+91 9876543211',
      email: 'hello@glamourstudio.com',
      address: '45, Indiranagar, Bengaluru',
      avgServiceTime: 30,
      queueActive: true,
      queuePaused: false,
      workingHours: [
        { day: 'Monday', isOpen: true, openTime: '10:00', closeTime: '20:00' },
        { day: 'Tuesday', isOpen: true, openTime: '10:00', closeTime: '20:00' },
        { day: 'Wednesday', isOpen: false, openTime: '10:00', closeTime: '20:00' },
        { day: 'Thursday', isOpen: true, openTime: '10:00', closeTime: '20:00' },
        { day: 'Friday', isOpen: true, openTime: '10:00', closeTime: '20:00' },
        { day: 'Saturday', isOpen: true, openTime: '09:00', closeTime: '21:00' },
        { day: 'Sunday', isOpen: true, openTime: '10:00', closeTime: '18:00' }
      ]
    });

    const coachingBusiness = await BusinessProfile.create({
      owner: owners[2]._id,
      businessName: 'Bright Minds Coaching',
      category: 'Coaching',
      description: 'Expert coaching for JEE, NEET, and competitive exams. Individual & batch sessions.',
      phone: '+91 9876543212',
      email: 'info@brightminds.com',
      address: '78, HSR Layout, Bengaluru',
      avgServiceTime: 60,
      queueActive: false,
      queuePaused: false,
      workingHours: [
        { day: 'Monday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Tuesday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Wednesday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Thursday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Friday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Saturday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
        { day: 'Sunday', isOpen: false, openTime: '09:00', closeTime: '14:00' }
      ]
    });

    console.log('🏢 Business profiles created');

    // Clinic Services
    const clinicServices = await Service.insertMany([
      { business: clinicBusiness._id, owner: owners[0]._id, name: 'General Consultation', description: 'General health checkup and consultation with the physician.', duration: 20, price: 300, category: 'Consultation' },
      { business: clinicBusiness._id, owner: owners[0]._id, name: 'Blood Pressure Check', description: 'Quick BP monitoring and report.', duration: 10, price: 100, category: 'Checkup' },
      { business: clinicBusiness._id, owner: owners[0]._id, name: 'Diabetes Screening', description: 'Blood sugar level test and consultation.', duration: 30, price: 500, category: 'Screening' },
      { business: clinicBusiness._id, owner: owners[0]._id, name: 'Vaccination', description: 'Flu shots, routine vaccines and immunization.', duration: 15, price: 200, category: 'Vaccination' },
    ]);

    // Salon Services
    const salonServices = await Service.insertMany([
      { business: salonBusiness._id, owner: owners[1]._id, name: 'Haircut (Men)', description: 'Modern haircut with wash and dry.', duration: 30, price: 250, category: 'Hair' },
      { business: salonBusiness._id, owner: owners[1]._id, name: 'Haircut (Women)', description: 'Haircut with wash, dry, and styling.', duration: 45, price: 400, category: 'Hair' },
      { business: salonBusiness._id, owner: owners[1]._id, name: 'Hair Color', description: 'Full hair coloring with premium products.', duration: 90, price: 1500, category: 'Hair' },
      { business: salonBusiness._id, owner: owners[1]._id, name: 'Facial', description: 'Deep cleansing and brightening facial treatment.', duration: 60, price: 800, category: 'Skin' },
      { business: salonBusiness._id, owner: owners[1]._id, name: 'Manicure & Pedicure', description: 'Classic mani-pedi with nail polish.', duration: 60, price: 600, category: 'Nails' },
    ]);

    // Coaching Services
    const coachingServices = await Service.insertMany([
      { business: coachingBusiness._id, owner: owners[2]._id, name: 'JEE Maths Session', description: '1-hour focused session on JEE Mathematics.', duration: 60, price: 800, category: 'JEE' },
      { business: coachingBusiness._id, owner: owners[2]._id, name: 'NEET Biology Class', description: 'Detailed NEET Biology concept class.', duration: 60, price: 700, category: 'NEET' },
      { business: coachingBusiness._id, owner: owners[2]._id, name: 'Doubt Clearing Session', description: 'Open doubt clearing session for any subject.', duration: 30, price: 400, category: 'General' },
    ]);

    console.log('🛠️  Services created');

    // Create Appointments (today and upcoming)
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today); dayAfter.setDate(dayAfter.getDate() + 2);
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);

    await Appointment.insertMany([
      {
        customer: customers[0]._id, business: clinicBusiness._id, service: clinicServices[0]._id,
        date: today, timeSlot: '10:00', endTime: '10:20', status: 'confirmed', notes: 'Follow-up visit'
      },
      {
        customer: customers[1]._id, business: clinicBusiness._id, service: clinicServices[2]._id,
        date: today, timeSlot: '11:00', endTime: '11:30', status: 'completed'
      },
      {
        customer: customers[2]._id, business: salonBusiness._id, service: salonServices[0]._id,
        date: today, timeSlot: '14:00', endTime: '14:30', status: 'pending'
      },
      {
        customer: customers[0]._id, business: salonBusiness._id, service: salonServices[3]._id,
        date: tomorrow, timeSlot: '11:00', endTime: '12:00', status: 'pending'
      },
      {
        customer: customers[1]._id, business: coachingBusiness._id, service: coachingServices[0]._id,
        date: tomorrow, timeSlot: '15:00', endTime: '16:00', status: 'confirmed'
      },
      {
        customer: customers[3]._id, business: clinicBusiness._id, service: clinicServices[1]._id,
        date: yesterday, timeSlot: '09:00', endTime: '09:10', status: 'completed'
      },
      {
        customer: customers[2]._id, business: clinicBusiness._id, service: clinicServices[3]._id,
        date: dayAfter, timeSlot: '10:30', endTime: '10:45', status: 'pending'
      },
    ]);

    console.log('📅 Appointments created');

    // Create Queue Entries for today
    const queueEntries = await QueueEntry.insertMany([
      {
        business: clinicBusiness._id, customer: customers[0]._id, service: clinicServices[0]._id,
        tokenNumber: 1, position: 0, status: 'completed', date: today, joinedAt: new Date(today.getTime() + 9*60*60*1000)
      },
      {
        business: clinicBusiness._id, customer: customers[1]._id, service: clinicServices[1]._id,
        tokenNumber: 2, position: 0, status: 'in-service', date: today, joinedAt: new Date(today.getTime() + 9.5*60*60*1000)
      },
      {
        business: clinicBusiness._id, customer: customers[2]._id, service: clinicServices[0]._id,
        tokenNumber: 3, position: 1, status: 'waiting', estimatedWaitTime: 20, date: today, joinedAt: new Date(today.getTime() + 10*60*60*1000)
      },
      {
        business: clinicBusiness._id, customer: customers[3]._id, service: clinicServices[3]._id,
        tokenNumber: 4, position: 2, status: 'waiting', estimatedWaitTime: 40, date: today, joinedAt: new Date(today.getTime() + 10.2*60*60*1000)
      },
      {
        business: salonBusiness._id, customer: customers[0]._id, service: salonServices[0]._id,
        tokenNumber: 1, position: 1, status: 'waiting', estimatedWaitTime: 30, date: today, joinedAt: new Date(today.getTime() + 11*60*60*1000)
      },
    ]);

    console.log('🔢 Queue entries created');

    console.log('\n✅ Seed completed successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Demo Login Credentials');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Owner:    owner@demo.com / demo123');
    console.log('  Salon:    salon@demo.com / demo123');
    console.log('  Customer: customer@demo.com / demo123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
