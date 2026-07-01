const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Lead = require('../models/Lead');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const seedLeads = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mini-crm';
    
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('Connected to MongoDB for seeding leads...');
    
    // Clear existing leads
    await Lead.deleteMany({});
    console.log('Cleared existing leads.');

    // Helper to calculate date relative to now
    const daysAgo = (days) => {
      const date = new Date();
      date.setDate(date.getDate() - days);
      return date;
    };

    const mockLeads = [
      {
        fullName: 'John Doe',
        email: 'john.doe@acme.com',
        phone: '+1 555-0199',
        company: 'Acme Corp',
        source: 'Website',
        status: 'New',
        notes: '[2026-06-15 10:00:00]: Lead submitted from main website contact form.\n[2026-06-16 09:30:00]: Assigned to sales representative.',
        createdAt: daysAgo(14),
      },
      {
        fullName: 'Sarah Jenkins',
        email: 'sarah.j@techstart.io',
        phone: '+1 555-0143',
        company: 'TechStart',
        source: 'Referral',
        status: 'Contacted',
        notes: '[2026-06-16 11:30:00]: Referred by partner. Spoke briefly and scheduled a demo for next week.',
        createdAt: daysAgo(13),
      },
      {
        fullName: 'David Lee',
        email: 'david.lee@globalfinance.com',
        phone: '+1 555-0182',
        company: 'Global Finance',
        source: 'Email Outreach',
        status: 'Follow-up',
        notes: '[2026-06-18 09:15:00]: Sent introduction email and product brochure.\n[2026-06-19 14:20:00]: Received reply showing interest. Sent scheduling link.',
        createdAt: daysAgo(12),
      },
      {
        fullName: 'Elena Rostova',
        email: 'elena@cybersec.ru',
        phone: '+1 555-0165',
        company: 'CyberSec Ltd',
        source: 'Website',
        status: 'Qualified',
        notes: '[2026-06-19 14:00:00]: Budget approved. Looking for enterprise deployment. Passed BANT qualification.',
        createdAt: daysAgo(11),
      },
      {
        fullName: 'Marcus Aurelius',
        email: 'marcus@rome.org',
        phone: '+1 555-0111',
        company: 'Roman Foundations',
        source: 'Event',
        status: 'Converted',
        notes: '[2026-06-20 16:45:00]: Closed deal! Signed contract for 50 licenses.\n[2026-06-21 09:00:00]: Onboarding session scheduled.',
        createdAt: daysAgo(10),
      },
      {
        fullName: 'Amanda Smith',
        email: 'amanda@retailgiants.com',
        phone: '+1 555-0122',
        company: 'Retail Giants',
        source: 'Google Search',
        status: 'Lost',
        notes: '[2026-06-21 13:20:00]: Chose competitor due to lower pricing tier. Will check back in 6 months.',
        createdAt: daysAgo(9),
      },
      {
        fullName: 'Raj Patel',
        email: 'raj@mumbaisolutions.in',
        phone: '+91 98765 43210',
        company: 'Mumbai Solutions',
        source: 'Website',
        status: 'New',
        notes: '[2026-06-22 10:10:00]: Signed up for product demo.',
        createdAt: daysAgo(8),
      },
      {
        fullName: 'Emma Watson',
        email: 'emma@magicmedia.co.uk',
        phone: '+44 20 7946 0958',
        company: 'Magic Media',
        source: 'Referral',
        status: 'Contacted',
        notes: '[2026-06-23 15:30:00]: Left voicemail. Will call again tomorrow.',
        createdAt: daysAgo(7),
      },
      {
        fullName: 'Carlos Santana',
        email: 'carlos@guitarsolo.com',
        phone: '+1 555-0177',
        company: 'Guitar Solo',
        source: 'Google Search',
        status: 'Follow-up',
        notes: '[2026-06-24 11:00:00]: Followed up. They requested a customized feature list.',
        createdAt: daysAgo(6),
      },
      {
        fullName: 'Yuki Tanaka',
        email: 'yuki@tokyotech.jp',
        phone: '+81 3 5555 0192',
        company: 'Tokyo Tech',
        source: 'Partner',
        status: 'Qualified',
        notes: '[2026-06-25 09:00:00]: Technical evaluation passed. Moving to commercial negotiation.',
        createdAt: daysAgo(5),
      },
      {
        fullName: 'Liam Neeson',
        email: 'liam@taken.com',
        phone: '+1 555-0155',
        company: 'Mills Associates',
        source: 'Event',
        status: 'Converted',
        notes: '[2026-06-26 17:30:00]: Deal closed. Payment received.\n[2026-06-27 10:00:00]: Account manager assigned.',
        createdAt: daysAgo(4),
      },
      {
        fullName: 'Sophia Loren',
        email: 'sophia@cinecitta.it',
        phone: '+39 06 555 1234',
        company: 'Cinecitta',
        source: 'Website',
        status: 'New',
        notes: '[2026-06-27 12:00:00]: Inquired about API access.',
        createdAt: daysAgo(3),
      },
      {
        fullName: 'Oliver Kahn',
        email: 'oliver@bayern.de',
        phone: '+49 89 555 9876',
        company: 'Titan GK',
        source: 'Google Search',
        status: 'Contacted',
        notes: '[2026-06-28 14:15:00]: Initial call completed. Very interested in our analytics dashboard.',
        createdAt: daysAgo(2),
      },
      {
        fullName: 'Isabella Swan',
        email: 'bella@forks.gov',
        phone: '+1 555-0134',
        company: 'Cullen & Co',
        source: 'Email Outreach',
        status: 'Follow-up',
        notes: '[2026-06-29 10:30:00]: Requested contract templates.',
        createdAt: daysAgo(1),
      },
      {
        fullName: 'Jack Sparrow',
        email: 'jack@blackpearl.com',
        phone: '+1 555-0123',
        company: 'Seven Seas Trading',
        source: 'Event',
        status: 'Qualified',
        notes: '[2026-06-30 16:00:00]: Verified budget and timing. Ready to purchase next week.',
        createdAt: daysAgo(0),
      },
    ];

    await Lead.insertMany(mockLeads);
    console.log('Seeded 15 mock leads successfully.');
    
    mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding leads:', error.message);
    process.exit(1);
  }
};

seedLeads();
