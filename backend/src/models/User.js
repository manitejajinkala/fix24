import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: '9876543210' },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['citizen', 'worker', 'admin', 'supervisor'], 
    default: 'citizen' 
  },
  department: { 
    type: String, 
    enum: ['Roads', 'Sanitation', 'Electricity', 'Water', 'General'], 
    default: 'General' 
  },
  wardNumber: { type: Number, default: 12 },
  avatar: { type: String, default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80' },
  isAvailable: { type: Boolean, default: true },
  assignedTasksCount: { type: Number, default: 0 },
  resolvedTasksCount: { type: Number, default: 0 }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
