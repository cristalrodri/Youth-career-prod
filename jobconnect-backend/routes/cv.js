import express from 'express';
import CV from '../models/CV.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// ATS Keywords database (common keywords by category)
const ATS_KEYWORDS = {
  technical: ['javascript', 'python', 'react', 'node.js', 'sql', 'mongodb', 'aws', 'docker', 'git', 'api', 'frontend', 'backend', 'full-stack', 'devops', 'testing', 'agile', 'scrum'],
  soft: ['leadership', 'communication', 'teamwork', 'problem-solving', 'analytical', 'creative', 'adaptable', 'organized', 'detail-oriented', 'time-management'],
  action: ['developed', 'implemented', 'designed', 'led', 'managed', 'created', 'built', 'improved', 'optimized', 'achieved', 'delivered', 'collaborated', 'analyzed']
};

// Calculate ATS Score
const calculateATSScore = (cv) => {
  let score = 0;
  const analysis = {
    keywords: [],
    suggestions: [],
    strengths: [],
    weaknesses: []
  };

  // Check summary (20 points)
  if (cv.summary && cv.summary.length > 50) {
    score += 20;
    analysis.strengths.push('Professional summary present');
  } else {
    analysis.weaknesses.push('Add a professional summary (2-3 sentences)');
    analysis.suggestions.push('Include a brief summary highlighting your key skills and career goals');
  }

  // Check work experience (25 points)
  if (cv.workExperience && cv.workExperience.length > 0) {
    score += 15;
    const hasActionVerbs = cv.workExperience.some(exp => 
      ATS_KEYWORDS.action.some(verb => exp.description?.toLowerCase().includes(verb))
    );
    if (hasActionVerbs) {
      score += 10;
      analysis.strengths.push('Uses strong action verbs');
    } else {
      analysis.suggestions.push('Use action verbs like "Developed", "Led", "Implemented"');
    }
  } else {
    analysis.weaknesses.push('Add work experience or projects');
  }

  // Check education (15 points)
  if (cv.education && cv.education.length > 0) {
    score += 15;
    analysis.strengths.push('Education section complete');
  } else {
    analysis.weaknesses.push('Add education information');
  }

  // Check skills (20 points)
  if (cv.skills && cv.skills.length >= 5) {
    score += 20;
    const technicalSkills = cv.skills.filter(skill =>
      ATS_KEYWORDS.technical.some(keyword => skill.name.toLowerCase().includes(keyword))
    );
    if (technicalSkills.length > 0) {
      analysis.keywords.push(...technicalSkills.map(s => s.name));
      analysis.strengths.push(`${technicalSkills.length} in-demand technical skills listed`);
    }
  } else {
    analysis.suggestions.push('Add at least 5 relevant skills');
  }

  // Check contact info (10 points)
  const { personalInfo } = cv;
  if (personalInfo?.email && personalInfo?.phone) {
    score += 10;
  } else {
    analysis.weaknesses.push('Add complete contact information');
  }

  // Check formatting (10 points)
  if (personalInfo?.linkedIn || personalInfo?.github) {
    score += 10;
    analysis.strengths.push('Professional links included');
  } else {
    analysis.suggestions.push('Add LinkedIn or GitHub profile');
  }

  return {
    score: Math.min(score, 100),
    analysis
  };
};

// @route   POST /api/cv
// @desc    Create new CV
// @access  Private (Student)
router.post('/', protect, authorize('student'), async (req, res) => {
  try {
    const cv = await CV.create({
      user: req.user._id,
      ...req.body
    });

    // Calculate ATS score
    const { score, analysis } = calculateATSScore(cv);
    cv.atsScore = score;
    cv.atsAnalysis = analysis;
    await cv.save();

    res.status(201).json(cv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/cv
// @desc    Get user's CVs
// @access  Private (Student)
router.get('/', protect, authorize('student'), async (req, res) => {
  try {
    const cvs = await CV.find({ user: req.user._id });
    res.json(cvs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/cv/:id
// @desc    Get CV by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);
    
    if (!cv) {
      return res.status(404).json({ message: 'CV not found' });
    }

    // Check if user owns this CV or is an employer viewing application
    if (cv.user.toString() !== req.user._id.toString() && req.user.role !== 'employer') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(cv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/cv/:id
// @desc    Update CV
// @access  Private (Student)
router.put('/:id', protect, authorize('student'), async (req, res) => {
  try {
    let cv = await CV.findById(req.params.id);

    if (!cv) {
      return res.status(404).json({ message: 'CV not found' });
    }

    if (cv.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    cv = await CV.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // Recalculate ATS score
    const { score, analysis } = calculateATSScore(cv);
    cv.atsScore = score;
    cv.atsAnalysis = analysis;
    await cv.save();

    res.json(cv);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/cv/:id
// @desc    Delete CV
// @access  Private (Student)
router.delete('/:id', protect, authorize('student'), async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);

    if (!cv) {
      return res.status(404).json({ message: 'CV not found' });
    }

    if (cv.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await cv.deleteOne();
    res.json({ message: 'CV deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/cv/:id/ai-suggestions
// @desc    Get AI suggestions for CV improvement (simulated)
// @access  Private (Student)
router.post('/:id/ai-suggestions', protect, authorize('student'), async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);

    if (!cv) {
      return res.status(404).json({ message: 'CV not found' });
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const suggestions = [];

    // Summary suggestions
    if (!cv.summary || cv.summary.length < 50) {
      suggestions.push({
        section: 'summary',
        type: 'missing',
        suggestion: 'Add a compelling professional summary that highlights your key strengths and career goals',
        example: 'Results-driven software developer with 2+ years of experience building scalable web applications. Proficient in React, Node.js, and cloud technologies. Seeking to leverage technical expertise to drive innovation at a forward-thinking tech company.'
      });
    }

    // Action verb suggestions
    const weakVerbs = ['responsible for', 'worked on', 'helped with', 'did'];
    const strongVerbs = ['Developed', 'Implemented', 'Led', 'Architected', 'Optimized', 'Delivered'];
    
    cv.workExperience?.forEach((exp, index) => {
      const hasWeakVerbs = weakVerbs.some(verb => 
        exp.description?.toLowerCase().includes(verb)
      );
      if (hasWeakVerbs) {
        suggestions.push({
          section: 'workExperience',
          index,
          type: 'improvement',
          suggestion: `Replace passive language with strong action verbs`,
          examples: strongVerbs
        });
      }
    });

    // Skills suggestions
    if (!cv.skills || cv.skills.length < 5) {
      suggestions.push({
        section: 'skills',
        type: 'missing',
        suggestion: 'Add more relevant technical skills to improve your ATS score',
        examples: ['React.js', 'Node.js', 'MongoDB', 'AWS', 'Docker', 'Git', 'REST APIs', 'Agile/Scrum']
      });
    }

    res.json({
      suggestions,
      message: 'AI analysis complete'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
