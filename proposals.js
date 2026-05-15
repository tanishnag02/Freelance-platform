const express = require('express');
const Proposal = require('../models/Proposal');
const Post = require('../models/Post');
const { authMiddleware } = require('./middleware');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'developer') {
      return res.status(403).json({ message: 'Only developers can send proposals' });
    }
    const { postId, coverLetter, bid } = req.body;
    const trimmedPostId = postId.trim();
    const post = await Post.findById(trimmedPostId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    const proposal = await Proposal.create({
      post: trimmedPostId,
      developer: req.user._id,
      coverLetter,
      bid,
    });
    res.json(proposal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const filter = req.user.role === 'developer'
      ? { developer: req.user._id }
      : {};

    const proposals = await Proposal.find(filter)
      .populate('post')
      .populate('developer', 'name email');

    res.json(proposals);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
