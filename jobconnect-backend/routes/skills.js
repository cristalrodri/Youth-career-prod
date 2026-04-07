import express from 'express';
import User from '../models/User.js';
import LearningPath from '../models/LearningPath.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Market demand data (static but realistic)
const MARKET_DEMAND = {
  'React': 95,
  'Node.js': 85,
  'JavaScript': 90,
  'TypeScript': 80,
  'Python': 85,
  'SQL': 75,
  'MongoDB': 70,
  'PostgreSQL': 72,
  'AWS': 80,
  'Docker': 75,
  'Kubernetes': 70,
  'Git': 88,
  'REST APIs': 82,
  'GraphQL': 65,
  'Testing': 70,
  'CI/CD': 68,
  'Agile': 75,
  'DevOps': 73
};

// @route   GET /api/skills/market-demand
// @desc    Get market demand for skills
// @access  Public
router.get('/market-demand', async (req, res) => {
  try {
    const { skills } = req.query;
    
    if (skills) {
      const skillArray = skills.split(',');
      const demand = {};
      skillArray.forEach(skill => {
        demand[skill] = MARKET_DEMAND[skill] || 50;
      });
      return res.json(demand);
    }
    
    res.json(MARKET_DEMAND);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/skills/recommendations
// @desc    Get skill recommendations based on user's current skills
// @access  Private (Student)
router.get('/recommendations', protect, authorize('student'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const userSkills = user.skills.map(s => s.name);
    
    // Recommend skills based on what they already have
    const recommendations = [];
    
    if (userSkills.some(s => s.toLowerCase().includes('react'))) {
      recommendations.push({ skill: 'TypeScript', reason: 'Complements React development', demand: 80 });
      recommendations.push({ skill: 'Next.js', reason: 'Advanced React framework', demand: 75 });
    }
    
    if (userSkills.some(s => s.toLowerCase().includes('javascript'))) {
      recommendations.push({ skill: 'Node.js', reason: 'Backend JavaScript', demand: 85 });
    }
    
    if (userSkills.some(s => s.toLowerCase().includes('node'))) {
      recommendations.push({ skill: 'MongoDB', reason: 'Popular with Node.js', demand: 70 });
      recommendations.push({ skill: 'Express.js', reason: 'Node.js framework', demand: 78 });
    }
    
    // Add general high-demand skills not in user's list
    if (!userSkills.some(s => s.toLowerCase().includes('docker'))) {
      recommendations.push({ skill: 'Docker', reason: 'Essential DevOps tool', demand: 75 });
    }
    
    if (!userSkills.some(s => s.toLowerCase().includes('git'))) {
      recommendations.push({ skill: 'Git', reason: 'Version control essential', demand: 88 });
    }
    
    res.json(recommendations.slice(0, 5));
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/skills/learning-paths
// @desc    Get learning paths
// @access  Public
router.get('/learning-paths', async (req, res) => {
  try {
    const { skill, difficulty } = req.query;
    const query = { isActive: true };
    
    if (skill) {
      query.skills = new RegExp(skill, 'i');
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }
    
    const paths = await LearningPath.find(query);
    res.json(paths);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/skills/learning-paths/:id/enroll
// @desc    Enroll in learning path
// @access  Private (Student)
router.post('/learning-paths/:id/enroll', protect, authorize('student'), async (req, res) => {
  try {
    const path = await LearningPath.findById(req.params.id);
    
    if (!path) {
      return res.status(404).json({ message: 'Learning path not found' });
    }
    
    const alreadyEnrolled = path.enrolledUsers.some(
      e => e.user.toString() === req.user._id.toString()
    );
    
    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'Already enrolled' });
    }
    
    path.enrolledUsers.push({
      user: req.user._id,
      progress: 0,
      completedModules: []
    });
    
    await path.save();
    res.json({ message: 'Enrolled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/skills/learning-paths/:id/progress
// @desc    Update learning path progress
// @access  Private (Student)
router.put('/learning-paths/:id/progress', protect, authorize('student'), async (req, res) => {
  try {
    const { completedModule } = req.body;
    const path = await LearningPath.findById(req.params.id);
    
    const enrollment = path.enrolledUsers.find(
      e => e.user.toString() === req.user._id.toString()
    );
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this path' });
    }
    
    if (!enrollment.completedModules.includes(completedModule)) {
      enrollment.completedModules.push(completedModule);
    }
    
    enrollment.progress = (enrollment.completedModules.length / path.modules.length) * 100;
    
    if (enrollment.progress === 100) {
      enrollment.completedAt = Date.now();
    }
    
    await path.save();
    res.json({ progress: enrollment.progress });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
