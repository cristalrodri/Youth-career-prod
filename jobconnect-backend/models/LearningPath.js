import mongoose from 'mongoose';

const learningPathSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  skills: [String],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  estimatedHours: Number,
  
  modules: [{
    title: String,
    description: String,
    order: Number,
    resources: [{
      type: {
        type: String,
        enum: ['video', 'article', 'course', 'exercise', 'project']
      },
      title: String,
      url: String,
      platform: String,
      duration: Number,
      free: Boolean
    }]
  }],
  
  enrolledUsers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    progress: {
      type: Number,
      default: 0
    },
    completedModules: [Number],
    startedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date
  }],
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('LearningPath', learningPathSchema);
