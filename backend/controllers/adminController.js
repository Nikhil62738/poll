const Poll = require('../models/Poll');
const User = require('../models/User');

// GET /api/admin/polls
const getAllPolls = async (req, res) => {
  try {
    const polls = await Poll.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(polls);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching polls' });
  }
};

// DELETE /api/admin/polls/:id
const deletePoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }
    await Poll.findByIdAndDelete(req.params.id);
    res.json({ message: 'Poll deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting poll' });
  }
};

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const totalPolls = await Poll.countDocuments();
    const activePolls = await Poll.countDocuments({ expiresAt: { $gt: new Date() } });
    const totalUsers = await User.countDocuments();
    const polls = await Poll.find();
    const totalVotes = polls.reduce((sum, poll) =>
      sum + poll.options.reduce((s, opt) => s + opt.votes, 0), 0
    );

    res.json({ totalPolls, activePolls, totalUsers, totalVotes });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
};

module.exports = { getAllPolls, deletePoll, getStats, getAllUsers };
