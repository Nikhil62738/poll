const express = require('express');
const router = express.Router();
const { createPoll, getPolls, getPoll, vote, deletePoll, getMyPolls } = require('../controllers/pollController');
const { protect } = require('../middleware/auth');

router.get('/', getPolls);
router.get('/mine', protect, getMyPolls);
router.get('/:id', getPoll);
router.post('/create', protect, createPoll);
router.post('/vote/:id', protect, vote);
router.delete('/:id', protect, deletePoll);

module.exports = router;
