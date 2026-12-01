const express = require('express');
const router = express.Router();
const { getNotesByProject, createNote, updateNote, deleteNote } = require('../controllers/notesController');
const { protect } = require('../middleware/authMiddleware');

router.get('/project/:projectId', protect, getNotesByProject);
router.post('/', protect, createNote);
router.route('/:id').put(protect, updateNote).delete(protect, deleteNote);

module.exports = router;
