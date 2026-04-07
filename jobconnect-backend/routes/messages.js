import express from 'express';
import Message from '../models/Message.js';
import MentorSession from '../models/MentorSession.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/messages/conversations
// @desc    Get all conversations (sessions with messages)
// @access  Private
router.get('/conversations', protect, async (req, res) => {
  try {
    // Find all sessions where user is either mentor or student
    const sessions = await MentorSession.find({
      $or: [
        { mentor: req.user._id },
        { student: req.user._id }
      ],
      status: { $in: ['confirmed', 'completed'] }
    })
      .populate('mentor', 'name mentorProfile')
      .populate('student', 'name')
      .sort({ updatedAt: -1 });

    // Get unread message counts for each session
    const conversationsWithCounts = await Promise.all(
      sessions.map(async (session) => {
        const unreadCount = await Message.countDocuments({
          session: session._id,
          receiver: req.user._id,
          read: false
        });

        // Get last message
        const lastMessage = await Message.findOne({ session: session._id })
          .sort({ createdAt: -1 })
          .select('content createdAt sender');

        return {
          ...session.toObject(),
          unreadCount,
          lastMessage
        };
      })
    );

    res.json(conversationsWithCounts);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/session/:sessionId
// @desc    Get all messages for a session
// @access  Private
router.get('/session/:sessionId', protect, async (req, res) => {
  try {
    const session = await MentorSession.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is part of this session
    if (
      session.mentor.toString() !== req.user._id.toString() &&
      session.student.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const messages = await Message.find({ session: req.params.sessionId })
      .populate('sender', 'name')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      {
        session: req.params.sessionId,
        receiver: req.user._id,
        read: false
      },
      {
        read: true,
        readAt: Date.now()
      }
    );

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages/session/:sessionId
// @desc    Send a message in a session
// @access  Private
router.post('/session/:sessionId', protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    const session = await MentorSession.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if user is part of this session
    if (
      session.mentor.toString() !== req.user._id.toString() &&
      session.student.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Determine receiver
    const receiver =
      session.mentor.toString() === req.user._id.toString()
        ? session.student
        : session.mentor;

    const message = await Message.create({
      session: session._id,
      sender: req.user._id,
      receiver,
      content: content.trim()
    });

    const populatedMessage = await Message.findById(message._id).populate(
      'sender',
      'name'
    );

    // Emit real-time notification
    const io = req.app.get('io');
    io.to(receiver.toString()).emit('new_message', {
      sessionId: session._id,
      message: populatedMessage
    });

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/unread-count
// @desc    Get total unread message count
// @access  Private
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      read: false
    });

    res.json({ count });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/session/:sessionId/meeting-link
// @desc    Update meeting link for a session (mentor only)
// @access  Private (Mentor)
router.put('/session/:sessionId/meeting-link', protect, async (req, res) => {
  try {
    const { meetingLink } = req.body;

    const session = await MentorSession.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only mentor can set meeting link' });
    }

    session.meetingLink = meetingLink;
    await session.save();

    // Send notification to student
    const io = req.app.get('io');
    io.to(session.student.toString()).emit('meeting_link_updated', {
      sessionId: session._id,
      meetingLink
    });

    res.json(session);
  } catch (error) {
    console.error('Error updating meeting link:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;