import express from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/users/stats
// @desc    Get student dashboard statistics
// @access  Private (Student)
router.get('/stats', protect, authorize('student'), async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get all jobs where this student has applied
    const jobsWithApplications = await Job.find({
      'applicants.user': userId
    }).select('applicants');

    // Count total applications
    const applicationsSent = jobsWithApplications.length;

    // Get matched jobs (50%+ match)
    const user = await User.findById(userId);
    const allActiveJobs = await Job.find({ status: 'active' });
    
    // Calculate skill match for each job
    const calculateSkillMatch = (userSkills, jobSkills) => {
      if (!jobSkills || jobSkills.length === 0) return 0;
      
      const userSkillNames = userSkills.map(s => s.name.toLowerCase());
      const jobSkillNames = jobSkills.map(s => s.name.toLowerCase());
      
      const matchedSkills = jobSkillNames.filter(skill => 
        userSkillNames.includes(skill)
      );
      
      return Math.round((matchedSkills.length / jobSkillNames.length) * 100);
    };

    const matchedJobsCount = allActiveJobs.filter(job => {
      const matchScore = calculateSkillMatch(user.skills || [], job.skills || []);
      return matchScore >= 50;
    }).length;

    // Calculate profile strength
    user.calculateProfileStrength();
    await user.save();

    res.json({
      profileStrength: user.profileStrength,
      applicationsSent,
      matchedJobs: matchedJobsCount
    });
  } catch (error) {
    console.error('Error fetching student stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    Object.keys(req.body).forEach(key => {
      if (key !== 'password' && key !== 'email' && key !== 'role') {
        user[key] = req.body[key];
      }
    });
    
    user.calculateProfileStrength();
    await user.save();
    
    const updatedUser = await User.findById(req.user._id).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/skills
// @desc    Update user skills
// @access  Private
router.put('/skills', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.skills = req.body.skills;
    await user.save();
    res.json(user.skills);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;