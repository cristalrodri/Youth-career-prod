import mongoose from 'mongoose';

const cvSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    default: 'My CV'
  },
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    location: String,
    linkedIn: String,
    github: String,
    portfolio: String
  },
  summary: {
    type: String,
    default: ''
  },
  workExperience: [{
    company: String,
    position: String,
    location: String,
    startDate: Date,
    endDate: Date,
    current: Boolean,
    description: String,
    achievements: [String]
  }],
  education: [{
    institution: String,
    degree: String,
    field: String,
    startDate: Date,
    endDate: Date,
    current: Boolean,
    gpa: String,
    achievements: [String]
  }],
  skills: [{
    name: String,
    level: String,
    category: String
  }],
  projects: [{
    name: String,
    description: String,
    technologies: [String],
    link: String,
    startDate: Date,
    endDate: Date
  }],
  certifications: [{
    name: String,
    issuer: String,
    date: Date,
    expiryDate: Date,
    credentialId: String,
    link: String
  }],
  languages: [{
    name: String,
    proficiency: String
  }],
  
  atsScore: {
    type: Number,
    default: 0
  },
  atsAnalysis: {
    keywords: [String],
    suggestions: [String],
    strengths: [String],
    weaknesses: [String]
  },
  
  versions: [{
    name: String,
    targetRole: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('CV', cvSchema);
