const express = require('express');
const router = express.Router();
const { uploadFile, getFilesByProject, getFileContent, deleteFile } = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', protect, upload.single('file'), uploadFile);
router.get('/project/:projectId', protect, getFilesByProject);
router.get('/:id/content', protect, getFileContent);
router.delete('/:id', protect, deleteFile);

module.exports = router;
