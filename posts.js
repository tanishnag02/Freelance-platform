const express = require('express');
const Post = require('../models/Post');
const Proposal = require('../models/Proposal');
const { authMiddleware } = require('./middleware');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().populate('client', 'name email');
    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Only clients can create posts' });
    }
    const { title, description, budget, skills } = req.body;
    const post = await Post.create({
      title,
      description,
      budget,
      skills: skills ? skills.split(',').map((skill) => skill.trim()) : [],
      client: req.user._id,
    });
    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/my', authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find({ client: req.user._id }).populate('client', 'name email');
    const proposals = await Proposal.find({}).populate('developer', 'name email');
    res.json({ posts, proposals });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
