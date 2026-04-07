import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['job_match', 'application_update', 'mentor_session', 'skill_recommendation', 'system'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  link: String,
  
  data: {
    type: mongoose.Schema.Types.Mixed
  },
  
  read: {
    type: Boolean,
    default: false
  },
  
  readAt: Date
}, {
  timestamps: true
});

// Index for quick queries
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
