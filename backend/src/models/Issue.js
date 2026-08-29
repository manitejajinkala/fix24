import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Pothole', 'Streetlight', 'Garbage', 'Water Leakage', 'Drain Blockage', 'Traffic Signal', 'Public Toilet', 'Other'],
    required: true
  },
  department: {
    type: String,
    enum: ['Roads', 'Sanitation', 'Electricity', 'Water', 'General'],
    default: 'General'
  },
  priority: { 
    type: String, 
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], 
    default: 'MEDIUM' 
  },
  status: {
    type: String,
    enum: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'VERIFIED', 'ESCALATED', 'REJECTED'],
    default: 'REPORTED'
  },
  // GeoJSON Point for Maps & Proximity queries
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: { type: String, default: 'Indiranagar, Bangalore' },
    ward: { type: String, default: 'Ward 84 - Indiranagar' }
  },
  reportedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  assignedTo: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  // Media files (photos before and after resolution)
  images: {
    before: [{ type: String, required: true }],
    after: [{ type: String }]
  },
  
  // 24-Hour SLA Lifecycle
  slaExpiresAt: { 
    type: Date, 
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000)
  },
  resolvedAt: { type: Date },
  verifiedAt: { type: Date },
  isEscalated: { type: Boolean, default: false },
  
  // Worker Resolution details
  resolutionNotes: { type: String },
  
  // Community Upvotes ("I also face this issue")
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  upvoteCount: { type: Number, default: 0 },
  
  // Citizen verification & satisfaction rating (1-5)
  rating: { type: Number, min: 1, max: 5 },
  citizenFeedback: { type: String },
  
  // Timeline audit trail
  timeline: [{
    status: { type: String },
    action: { type: String },
    performedBy: { type: String },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String }
  }]
}, { timestamps: true });

issueSchema.index({ location: '2dsphere' });

export default mongoose.model('Issue', issueSchema);
