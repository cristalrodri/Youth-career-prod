import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  company: {
    name: String,
    logo: String,
    website: String
  },
  description: {
    type: String,
    required: true
  },
  requirements: [String],
  responsibilities: [String],
  skills: [{
    name: String,
    required: Boolean,
    level: String
  }],
  experienceLevel: {
    type: String,
    enum: ['entry-level', 'mid-level', 'senior', 'internship'],
    default: 'entry-level'
  },
  employmentType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship'],
    default: 'full-time'
  },
  location: {
    city: String,
    country: String,
    remote: {
      type: Boolean,
      default: false
    }
  },
  salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'KSh'
    },
    period: {
      type: String,
      enum: ['hour', 'month', 'year'],
      default: 'month'
    }
  },
  benefits: [String],
  
  applicationDeadline: Date,
  
  applicants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['applied', 'reviewing', 'shortlisted', 'interview', 'rejected', 'accepted'],
      default: 'applied'
    },
    cv: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CV'
    },
    coverLetter: String,
    matchScore: Number
  }],
  
  views: {
    type: Number,
    default: 0
  },
  
  status: {
    type: String,
    enum: ['draft', 'active', 'closed', 'filled'],
    default: 'active'
  },
  
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search optimization
jobSchema.index({ title: 'text', description: 'text', 'skills.name': 'text' });

export default mongoose.model('Job', jobSchema);
