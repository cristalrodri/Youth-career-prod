import express from 'express';
import Job from '../models/Job.js';
import User from '../models/User.js';
import CV from '../models/CV.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Calculate skill match percentage
const calculateSkillMatch = (userSkills, jobSkills) => {
  if (!jobSkills || jobSkills.length === 0) return 0;
  
  const userSkillNames = userSkills.map(s => s.name.toLowerCase());
  const jobSkillNames = jobSkills.map(s => s.name.toLowerCase());
  
  const matchedSkills = jobSkillNames.filter(skill => 
    userSkillNames.includes(skill)
  );
  
  const matchPercentage = (matchedSkills.length / jobSkillNames.length) * 100;
  return Math.round(matchPercentage);
};

// @route   POST /api/jobs
// @desc    Create a new job
// @access  Private (Employer)
router.post('/', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.create({
      employer: req.user._id,
      ...req.body
    });

    res.status(201).json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/my-jobs
// @desc    Get all jobs posted by the authenticated employer
// @access  Private (Employer)
router.get('/my-jobs', protect, authorize('employer'), async (req, res) => {
  try {
    const { 
      page = 1,
      limit = 10,
      status
    } = req.query;

    const query = { employer: req.user._id };

    // Optional status filter
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .populate('employer', 'name company')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs
// @desc    Get all jobs (with filtering)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      search, 
      location, 
      experienceLevel, 
      employmentType,
      remote,
      page = 1,
      limit = 10,
      userId, // For calculating match scores
      myJobs // flag to get only the authenticated employer's jobs
    } = req.query;

    const query = { status: 'active' };

    // If myJobs flag is set and user is authenticated as employer, filter by their ID
    if (myJobs === 'true' && userId) {
      query.employer = userId;
      delete query.status; // Show all statuses for employer's own jobs
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Location filter
    if (location) {
      query['location.city'] = new RegExp(location, 'i');
    }

    // Experience level filter
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    // Employment type filter
    if (employmentType) {
      query.employmentType = employmentType;
    }

    // Remote filter
    if (remote === 'true') {
      query['location.remote'] = true;
    }

    const jobs = await Job.find(query)
      .populate('employer', 'name company')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Calculate match scores if user is logged in
    if (userId) {
      const user = await User.findById(userId);
      if (user && user.skills) {
        jobs.forEach(job => {
          const matchScore = calculateSkillMatch(user.skills, job.skills);
          job._doc.matchScore = matchScore;
        });
      }
    }

    const count = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/matched
// @desc    Get matched jobs for student
// @access  Private (Student)
router.get('/matched', protect, authorize('student'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const jobs = await Job.find({ status: 'active' })
      .populate('employer', 'name company')
      .sort({ createdAt: -1 });

    // Calculate match scores
    const matchedJobs = jobs.map(job => {
      const matchScore = calculateSkillMatch(user.skills, job.skills);
      return {
        ...job._doc,
        matchScore
      };
    }).filter(job => job.matchScore >= 50) // Only show 50%+ matches
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(matchedJobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get single job
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name company email phone');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Increment views
    job.views += 1;
    await job.save();

    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update job
// @access  Private (Employer - owner only)
router.put('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete job
// @access  Private (Employer - owner only)
router.delete('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs/:id/apply
// @desc    Apply for a job
// @access  Private (Student)
router.post('/:id/apply', protect, authorize('student'), async (req, res) => {
  try {
    const { cvId, coverLetter } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already applied
    const alreadyApplied = job.applicants.some(
      app => app.user.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: 'Already applied to this job' });
    }

    // Get CV if provided
    let cv = null;
    if (cvId) {
      cv = await CV.findById(cvId);
      if (cv.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to use this CV' });
      }
    }

    // Calculate match score
    const user = await User.findById(req.user._id);
    const matchScore = calculateSkillMatch(user.skills, job.skills);

    // Add application
    job.applicants.push({
      user: req.user._id,
      cv: cvId,
      coverLetter,
      matchScore,
      status: 'applied'
    });

    await job.save();

    // Send notification to student
    await Notification.create({
      user: req.user._id,
      type: 'application_update',
      title: 'Application Submitted',
      message: `Your application for ${job.title} at ${job.company.name} has been submitted`,
      link: `/jobs/${job._id}`
    });

    // Emit real-time notification
    const io = req.app.get('io');
    io.to(req.user._id.toString()).emit('notification', {
      type: 'application_update',
      title: 'Application Submitted',
      message: `Your application for ${job.title} has been submitted`
    });

    res.json({ message: 'Application submitted successfully', matchScore });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/:id/applicants
// @desc    Get job applicants
// @access  Private (Employer - owner only)
router.get('/:id/applicants', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('applicants.user', 'name email phone location skills')
      .populate('applicants.cv');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(job.applicants);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/jobs/:id/applicants/:applicantId/status
// @desc    Update applicant status
// @access  Private (Employer - owner only)
router.put('/:id/applicants/:applicantId/status', protect, authorize('employer'), async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const applicant = job.applicants.id(req.params.applicantId);
    if (!applicant) {
      return res.status(404).json({ message: 'Applicant not found' });
    }

    applicant.status = status;
    await job.save();

    // Send notification to applicant
    await Notification.create({
      user: applicant.user,
      type: 'application_update',
      title: 'Application Update',
      message: `Your application for ${job.title} status has been updated to: ${status}`,
      link: `/jobs/${job._id}`
    });

    // Emit real-time notification
    const io = req.app.get('io');
    io.to(applicant.user.toString()).emit('notification', {
      type: 'application_update',
      title: 'Application Update',
      message: `Your application status has been updated to: ${status}`
    });

    res.json({ message: 'Applicant status updated', applicant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;