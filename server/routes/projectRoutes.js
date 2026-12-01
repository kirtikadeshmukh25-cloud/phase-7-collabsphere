const express = require('express');
const router = express.Router();
const {
  createProject,
  getUserProjects,
  getProjectById,
  addMember,
  togglePublic,
  updateReadme,
  getPublicProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

router.get('/public/:slug', getPublicProject);
router.route('/').get(protect, getUserProjects).post(protect, createProject);
router.route('/:id').get(protect, getProjectById);
router.post('/:id/members', protect, addMember);
router.patch('/:id/public', protect, togglePublic);
router.patch('/:id/readme', protect, updateReadme);

module.exports = router;
