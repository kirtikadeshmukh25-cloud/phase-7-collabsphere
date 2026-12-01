const fs = require('fs');
const path = require('path');
const File = require('../models/File');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const { projectId } = req.body;

    const newFile = await File.create({
      project: projectId,
      uploadedBy: req.user._id,
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });

    const populated = await File.findById(newFile._id).populate('uploadedBy', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFilesByProject = async (req, res) => {
  try {
    const files = await File.find({ project: req.params.projectId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFileContent = async (req, res) => {
  try {
    const fileDoc = await File.findById(req.params.id);
    if (!fileDoc) return res.status(404).json({ message: 'File not found' });

    const fullPath = path.join(__dirname, '../uploads', fileDoc.filename);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ message: 'Physical file missing on server' });
    }

    const content = fs.readFileSync(fullPath, 'utf-8');
    res.json({ content, file: fileDoc });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const fileDoc = await File.findById(req.params.id);
    if (!fileDoc) return res.status(404).json({ message: 'File not found' });

    const fullPath = path.join(__dirname, '../uploads', fileDoc.filename);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);

    await File.findByIdAndDelete(req.params.id);
    res.json({ message: 'File deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
