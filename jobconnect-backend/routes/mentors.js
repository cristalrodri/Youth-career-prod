import express from 'express';
import User from '../models/User.js';
import MentorSession from '../models/MentorSession.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/mentors
// @desc    Get all verified mentors
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {  search, expertise, page = 1, limit = 12 } = req.query;
    
    const query = {
      role: 'mentor',
      'mentorProfile.isVerified': true,
      isActive: true
    };

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { 'mentorProfile.title': new RegExp(search, 'i') }
      ];
    }

    if (expertise) {
      query['mentorProfile.expertise'] = expertise;
    }

    const mentors = await User.find(query)
      .select('name mentorProfile')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'mentorProfile.rating': -1 });

    const count = await User.countDocuments(query);

    res.json({
      mentors,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/mentors/sessions
// @desc    Book a mentor session
// @access  Private (Student)
router.post('/sessions', protect, authorize('student'), async (req, res) => {
  try {
    const { mentorId, topic, description, scheduledDate, duration } = req.body;

    const session = await MentorSession.create({
      mentor: mentorId,
      student: req.user._id,
      topic,
      description,
      scheduledDate,
      duration
    });

    await Notification.create({
      user: mentorId,
      type: 'mentor_session',
      title: 'New Session Request',
      message: `${req.user.name} has requested a session on ${topic}`,
      link: `/mentor/sessions/${session._id}`
    });

    const io = req.app.get('io');
    io.to(mentorId.toString()).emit('notification', {
      type: 'mentor_session',
      title: 'New Session Request'
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/mentors/sessions
// @desc    Get user's sessions
// @access  Private
router.get('/sessions', protect, async (req, res) => {
  try {
    const query = req.user.role === 'mentor'
      ? { mentor: req.user._id }
      : { student: req.user._id };

    const sessions = await MentorSession.find(query)
      .populate('mentor', 'name mentorProfile')
      .populate('student', 'name email')
      .sort({ scheduledDate: -1 });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/mentors/sessions/:id/status
// @desc    Update session status
// @access  Private (Mentor)
router.put('/sessions/:id/status', protect, authorize('mentor'), async (req, res) => {
  try {
    const { status } = req.body;
    const session = await MentorSession.findById(req.params.id);

    if (!session || session.mentor.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Session not found' });
    }

    session.status = status;
    await session.save();

    await Notification.create({
      user: session.student,
      type: 'mentor_session',
      title: 'Session Update',
      message: `Your session has been ${status}`,
      link: `/sessions/${session._id}`
    });

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
