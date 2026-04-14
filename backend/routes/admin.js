const express = require('express');
const router = express.Router();
const { getAllPolls, deletePoll, getStats, getAllUsers } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/polls', getAllPolls);
router.delete('/polls/:id', deletePoll);
router.get('/stats', getStats);
router.get('/users', getAllUsers);

module.exports = router;
