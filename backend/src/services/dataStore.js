import mongoose from 'mongoose';
import User from '../models/User.js';
import Issue from '../models/Issue.js';

// In-Memory store for offline/standalone execution without MongoDB server running
class InMemoryStore {
  constructor() {
    this.users = [];
    this.issues = [];
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    const now = new Date();

    const u1 = {
      _id: 'user_cit_1',
      name: 'Priya Sharma (Citizen)',
      email: 'citizen@fix24.gov.in',
      password: 'password123',
      phone: '9876543210',
      role: 'citizen',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      wardNumber: 84
    };

    const u2 = {
      _id: 'user_cit_2',
      name: 'Anand Verma (Citizen)',
      email: 'anand@fix24.gov.in',
      password: 'password123',
      phone: '9811223344',
      role: 'citizen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      wardNumber: 84
    };

    const w1 = {
      _id: 'user_w_roads',
      name: 'Ramesh Kumar (Roads Lead)',
      email: 'worker.roads@fix24.gov.in',
      password: 'password123',
      phone: '9845012345',
      role: 'worker',
      department: 'Roads',
      wardNumber: 84,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      isAvailable: true,
      assignedTasksCount: 1,
      resolvedTasksCount: 14
    };

    const w2 = {
      _id: 'user_w_san',
      name: 'Suresh Patil (Sanitation Lead)',
      email: 'worker.sanitation@fix24.gov.in',
      password: 'password123',
      phone: '9845098765',
      role: 'worker',
      department: 'Sanitation',
      wardNumber: 84,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
      isAvailable: true,
      assignedTasksCount: 1,
      resolvedTasksCount: 28
    };

    const w3 = {
      _id: 'user_w_elec',
      name: 'Vikram Gowda (Electrical Lead)',
      email: 'worker.electric@fix24.gov.in',
      password: 'password123',
      phone: '9845054321',
      role: 'worker',
      department: 'Electricity',
      wardNumber: 84,
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80',
      isAvailable: true,
      assignedTasksCount: 0,
      resolvedTasksCount: 19
    };

    const adm = {
      _id: 'user_admin',
      name: 'Dr. Meenakshi Sundaram (Zonal Commissioner)',
      email: 'admin@fix24.gov.in',
      password: 'password123',
      phone: '9900112233',
      role: 'admin',
      department: 'General',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80'
    };

    this.users = [u1, u2, w1, w2, w3, adm];

    this.issues = [
      {
        _id: 'iss_1',
        title: 'Dangerous Deep Pothole on 100 Feet Road',
        description: 'Large 2-foot wide pothole causing traffic slowdown and two-wheeler skids near 12th Main junction.',
        category: 'Pothole',
        department: 'Roads',
        priority: 'HIGH',
        status: 'ASSIGNED',
        location: {
          type: 'Point',
          coordinates: [77.6412, 12.9784],
          address: '100 Feet Road, Indiranagar, Bengaluru',
          ward: 'Ward 84 - Indiranagar'
        },
        reportedBy: u1,
        assignedTo: w1,
        images: {
          before: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80'],
          after: []
        },
        slaExpiresAt: new Date(now.getTime() + 14 * 60 * 60 * 1000).toISOString(),
        upvotes: [u2._id],
        upvoteCount: 1,
        createdAt: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString(),
        timeline: [
          { status: 'REPORTED', action: 'Issue logged by citizen', performedBy: 'Priya Sharma', timestamp: new Date(now.getTime() - 10 * 60 * 60 * 1000) },
          { status: 'ASSIGNED', action: 'Assigned to Roads Rapid Action Team', performedBy: 'Admin Desk', timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000) }
        ]
      },
      {
        _id: 'iss_2',
        title: 'Non-functional Streetlights on 5th Cross',
        description: 'Three consecutive streetlights are out, creating pitch dark conditions for night commuters and pedestrians.',
        category: 'Streetlight',
        department: 'Electricity',
        priority: 'MEDIUM',
        status: 'REPORTED',
        location: {
          type: 'Point',
          coordinates: [77.6380, 12.9719],
          address: '5th Cross, CMH Road, Bengaluru',
          ward: 'Ward 84 - Indiranagar'
        },
        reportedBy: u2,
        images: {
          before: ['https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80'],
          after: []
        },
        slaExpiresAt: new Date(now.getTime() + 19 * 60 * 60 * 1000).toISOString(),
        upvotes: [u1._id],
        upvoteCount: 1,
        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
        timeline: [
          { status: 'REPORTED', action: 'Issue reported with GPS coordinates', performedBy: 'Anand Verma', timestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000) }
        ]
      },
      {
        _id: 'iss_3',
        title: 'Overflowing Commercial Garbage Dump',
        description: 'Illegal waste dumping behind residential complex blocking half the walkway. Foul smell spreading.',
        category: 'Garbage',
        department: 'Sanitation',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        location: {
          type: 'Point',
          coordinates: [77.6450, 12.9740],
          address: 'Near Defense Colony Playground, Bengaluru',
          ward: 'Ward 84 - Indiranagar'
        },
        reportedBy: u1,
        assignedTo: w2,
        images: {
          before: ['https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80'],
          after: []
        },
        slaExpiresAt: new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString(),
        upvotes: [u1._id, u2._id],
        upvoteCount: 2,
        createdAt: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
        timeline: [
          { status: 'REPORTED', action: 'Issue reported', performedBy: 'Priya Sharma', timestamp: new Date(now.getTime() - 20 * 60 * 60 * 1000) },
          { status: 'ASSIGNED', action: 'Dispatched to Sanitation Team', performedBy: 'Admin Desk', timestamp: new Date(now.getTime() - 16 * 60 * 60 * 1000) },
          { status: 'IN_PROGRESS', action: 'Compactor vehicle en route', performedBy: 'Suresh Patil', timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000) }
        ]
      },
      {
        _id: 'iss_4',
        title: 'Drinking Water Pipeline Major Leakage',
        description: 'Main potable water supply pipe ruptured under footpath, continuous high-pressure water loss.',
        category: 'Water Leakage',
        department: 'Water',
        priority: 'CRITICAL',
        status: 'ESCALATED',
        isEscalated: true,
        location: {
          type: 'Point',
          coordinates: [77.6320, 12.9810],
          address: 'Old Airport Road Junction, Bengaluru',
          ward: 'Ward 84 - Indiranagar'
        },
        reportedBy: u2,
        images: {
          before: ['https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=600&q=80'],
          after: []
        },
        slaExpiresAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        upvotes: [u1._id, u2._id],
        upvoteCount: 2,
        createdAt: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString(),
        timeline: [
          { status: 'REPORTED', action: 'Logged by citizen', performedBy: 'Anand Verma', timestamp: new Date(now.getTime() - 26 * 60 * 60 * 1000) },
          { status: 'ESCALATED', action: 'SLA 24-Hour Timer Expired - Auto Escalated to Zonal Commissioner', performedBy: 'SLA Engine Cron', timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000) }
        ]
      },
      {
        _id: 'iss_5',
        title: 'Open Drain Slab Broken on School Route',
        description: 'Concrete slab over stormwater drain caved in. Replaced with heavy-duty precast cover.',
        category: 'Drain Blockage',
        department: 'Roads',
        priority: 'HIGH',
        status: 'RESOLVED',
        location: {
          type: 'Point',
          coordinates: [77.6490, 12.9760],
          address: '80 Feet Road near National Public School, Bengaluru',
          ward: 'Ward 84 - Indiranagar'
        },
        reportedBy: u1,
        assignedTo: w1,
        images: {
          before: ['https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80'],
          after: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80']
        },
        slaExpiresAt: new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString(),
        resolvedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        resolutionNotes: 'Installed new reinforced concrete slab (Grade M30) and cleared accumulated debris inside.',
        upvotes: [u1._id],
        upvoteCount: 1,
        createdAt: new Date(now.getTime() - 18 * 60 * 60 * 1000).toISOString(),
        timeline: [
          { status: 'REPORTED', action: 'Issue reported', performedBy: 'Priya Sharma', timestamp: new Date(now.getTime() - 18 * 60 * 60 * 1000) },
          { status: 'ASSIGNED', action: 'Assigned to Ramesh Kumar', performedBy: 'Admin Desk', timestamp: new Date(now.getTime() - 14 * 60 * 60 * 1000) },
          { status: 'RESOLVED', action: 'Replaced drain cover & uploaded verification photo', performedBy: 'Ramesh Kumar', timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000) }
        ]
      },
      {
        _id: 'iss_6',
        title: 'Malfunctioning Traffic Blinker at Crossroad',
        description: 'Flashing amber light controller burnt out, causing near collisions at intersection.',
        category: 'Traffic Signal',
        department: 'Electricity',
        priority: 'MEDIUM',
        status: 'VERIFIED',
        location: {
          type: 'Point',
          coordinates: [77.6355, 12.9735],
          address: '13th Main & 100ft Road Corner, Bengaluru',
          ward: 'Ward 84 - Indiranagar'
        },
        reportedBy: u1,
        assignedTo: w3,
        images: {
          before: ['https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80'],
          after: ['https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=600&q=80']
        },
        slaExpiresAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
        resolvedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        verifiedAt: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString(),
        resolutionNotes: 'Replaced burnt solar capacitor relay and re-synced blinker timings.',
        rating: 5,
        citizenFeedback: 'Fixed in under 6 hours! Very impressed with the speed of response.',
        upvotes: [u1._id],
        upvoteCount: 1,
        createdAt: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
        timeline: [
          { status: 'REPORTED', action: 'Issue reported', performedBy: 'Priya Sharma', timestamp: new Date(now.getTime() - 20 * 60 * 60 * 1000) },
          { status: 'RESOLVED', action: 'Relay replaced by Vikram Gowda', performedBy: 'Vikram Gowda', timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000) },
          { status: 'VERIFIED', action: 'Citizen approved resolution and gave 5-star rating', performedBy: 'Priya Sharma', timestamp: new Date(now.getTime() - 10 * 60 * 60 * 1000) }
        ]
      }
    ];

    this.initialized = true;
  }
}

export const inMemoryDB = new InMemoryStore();
inMemoryDB.init();

export const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};
