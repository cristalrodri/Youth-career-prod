import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['student', 'employer', 'mentor', 'admin'],
    default: 'student'
  },
  phone: String,
  location: String,
  bio: String,
  avatar: String,
  linkedIn: String,
  github: String,
  portfolio: String,
  
  // Student specific
  university: String,
  course: String,
  graduationYear: Number,
  skills: [{
    name: String,
    level: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    category: String
  }],
  
  // Employer specific
  company: {
    name: String,
    website: String,
    industry: String,
    size: String,
    description: String
  },
  
  // Mentor specific
  mentorProfile: {
    title: String,
    currentCompany: String,
    yearsOfExperience: Number,
    expertise: [String],
    bio: String,
    hourlyRate: Number,
    rating: {
      type: Number,
      default: 0
    },
    totalSessions: {
      type: Number,
      default: 0
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    availability: [{
      day: String,
      slots: [String]
    }]
  },
  
  profileStrength: {
    type: Number,
    default: 0
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  lastLogin: Date
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate profile strength
userSchema.methods.calculateProfileStrength = function() {
  let strength = 0;
  const fields = ['name', 'email', 'phone', 'location', 'bio'];
  
  fields.forEach(field => {
    if (this[field]) strength += 20;
  });
  
  if (this.role === 'student') {
    if (this.university) strength += 10;
    if (this.skills && this.skills.length > 0) strength += 10;
  }
  
  this.profileStrength = Math.min(strength, 100);
  return this.profileStrength;
};

export default mongoose.model('User', userSchema);
