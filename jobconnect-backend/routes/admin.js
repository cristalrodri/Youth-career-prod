import express from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Private (Admin)
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalEmployers = await User.countDocuments({ role: 'employer' });
    const totalMentors = await User.countDocuments({ role: 'mentor' });
    const totalJobs = await Job.countDocuments({ status: 'active' });
    const pendingMentors = await User.countDocuments({ 
      role: 'mentor', 
      'mentorProfile.isVerified': false 
    });
    
    res.json({
      totalUsers,
      totalStudents,
      totalEmployers,
      totalMentors,
      totalJobs,
      pendingMentors
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/analytics/users
// @desc    Get user growth analytics (last 7 days)
// @access  Private (Admin)
router.get('/analytics/users', protect, authorize('admin'), async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const users = await User.find({
      createdAt: { $gte: sevenDaysAgo }
    }).select('createdAt');

    // Group by day
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyData[dateStr] = 0;
    }

    users.forEach(user => {
      const dateStr = new Date(user.createdAt).toISOString().split('T')[0];
      if (dailyData[dateStr] !== undefined) {
        dailyData[dateStr]++;
      }
    });

    res.json(dailyData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/analytics/jobs
// @desc    Get job posting analytics (last 7 days)
// @access  Private (Admin)
router.get('/analytics/jobs', protect, authorize('admin'), async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const jobs = await Job.find({
      createdAt: { $gte: sevenDaysAgo }
    }).select('createdAt');

    // Group by day
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyData[dateStr] = 0;
    }

    jobs.forEach(job => {
      const dateStr = new Date(job.createdAt).toISOString().split('T')[0];
      if (dailyData[dateStr] !== undefined) {
        dailyData[dateStr]++;
      }
    });

    res.json(dailyData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/analytics/applications
// @desc    Get application analytics (last 7 days)
// @access  Private (Admin)
router.get('/analytics/applications', protect, authorize('admin'), async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const jobs = await Job.find().select('applicants');

    // Group by day
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyData[dateStr] = 0;
    }

    jobs.forEach(job => {
      job.applicants.forEach(app => {
        if (app.appliedAt >= sevenDaysAgo) {
          const dateStr = new Date(app.appliedAt).toISOString().split('T')[0];
          if (dailyData[dateStr] !== undefined) {
            dailyData[dateStr]++;
          }
        }
      });
    });

    res.json(dailyData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/mentors/pending
// @desc    Get pending mentor verifications
// @access  Private (Admin)
router.get('/mentors/pending', protect, authorize('admin'), async (req, res) => {
  try {
    const mentors = await User.find({
      role: 'mentor',
      'mentorProfile.isVerified': false
    }).select('name email mentorProfile createdAt');
    
    res.json(mentors);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/mentors/:id/verify
// @desc    Verify a mentor
// @access  Private (Admin)
router.put('/mentors/:id/verify', protect, authorize('admin'), async (req, res) => {
  try {
    const mentor = await User.findById(req.params.id);
    
    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({ message: 'Mentor not found' });
    }
    
    mentor.mentorProfile.isVerified = true;
    await mentor.save();
    
    await Notification.create({
      user: mentor._id,
      type: 'system',
      title: 'Mentor Verification Approved',
      message: 'Congratulations! Your mentor profile has been verified. You can now start accepting sessions.',
      link: '/mentor/dashboard'
    });
    
    res.json({ message: 'Mentor verified successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    
    const users = await User.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Toggle user active status
// @access  Private (Admin)
router.put('/users/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.isActive = !user.isActive;
    await user.save();
    
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
