const Poll = require('../models/Poll');

// AI Insight Generator (no external API needed)
const generateInsight = (poll) => {
  const total = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
  if (total === 0) return "No votes yet. Be the first to vote!";

  const sorted = [...poll.options].sort((a, b) => b.votes - a.votes);
  const leader = sorted[0];
  const runnerUp = sorted[1];
  const leaderPct = Math.round((leader.votes / total) * 100);
  const runnerPct = Math.round((runnerUp.votes / total) * 100);
  const gap = leaderPct - runnerPct;

  let insight = `"${leader.text}" is leading with ${leaderPct}% of votes (${leader.votes} votes). `;

  if (gap < 5) {
    insight += `It's an extremely close race — "${runnerUp.text}" is right behind at ${runnerPct}%. Every vote counts!`;
  } else if (gap < 20) {
    insight += `"${runnerUp.text}" follows at ${runnerPct}%. The competition is heating up!`;
  } else if (leaderPct >= 70) {
    insight += `An overwhelming majority supports "${leader.text}". Strong community consensus detected.`;
  } else {
    insight += `"${runnerUp.text}" is the closest challenger at ${runnerPct}%. Watch this space!`;
  }

  if (poll.isExpired) {
    insight += ` This poll has closed — final results are in.`;
  } else {
    const remaining = Math.ceil((new Date(poll.expiresAt) - new Date()) / (1000 * 60 * 60));
    if (remaining < 24) {
      insight += ` ⚡ Poll closes in ${remaining} hour${remaining !== 1 ? 's' : ''}!`;
    }
  }

  return insight;
};

exports.createPoll = async (req, res) => {
  try {
    const { question, options, expiresAt, category } = req.body;

    if (!question || !options || options.length < 2) {
      return res.status(400).json({ message: 'Question and at least 2 options required' });
    }

    const formattedOptions = options.map(opt =>
      typeof opt === 'string' ? { text: opt, votes: 0 } : { text: opt.text, votes: 0 }
    );

    const poll = await Poll.create({
      question,
      options: formattedOptions,
      createdBy: req.user._id,
      expiresAt: new Date(expiresAt),
      category: category || 'General'
    });

    await poll.populate('createdBy', 'name email');
    res.status(201).json(poll);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPolls = async (req, res) => {
  try {
    const polls = await Poll.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    const pollsWithInsights = polls.map(poll => ({
      ...poll.toJSON(),
      insight: generateInsight(poll)
    }));

    res.json(pollsWithInsights);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id).populate('createdBy', 'name email');
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    res.json({
      ...poll.toJSON(),
      insight: generateInsight(poll)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.vote = async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    if (poll.isExpired) return res.status(400).json({ message: 'This poll has expired' });

    const hasVoted = poll.voters.some(v => v.toString() === req.user._id.toString());
    if (hasVoted) return res.status(400).json({ message: 'You have already voted on this poll' });

    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: 'Invalid option' });
    }

    poll.options[optionIndex].votes += 1;
    poll.voters.push(req.user._id);
    await poll.save();
    await poll.populate('createdBy', 'name email');

    res.json({
      ...poll.toJSON(),
      insight: generateInsight(poll)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deletePoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    const isOwner = poll.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this poll' });
    }

    await Poll.findByIdAndDelete(req.params.id);
    res.json({ message: 'Poll deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMyPolls = async (req, res) => {
  try {
    const polls = await Poll.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    const pollsWithInsights = polls.map(poll => ({
      ...poll.toJSON(),
      insight: generateInsight(poll)
    }));

    res.json(pollsWithInsights);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
