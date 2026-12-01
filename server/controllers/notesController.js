const Note = require('../models/Note');

exports.getNotesByProject = async (req, res) => {
  try {
    const notes = await Note.find({ project: req.params.projectId })
      .populate('author', 'name email')
      .sort({ updatedAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createNote = async (req, res) => {
  try {
    const { projectId, title, content } = req.body;
    const note = await Note.create({
      project: projectId,
      author: req.user._id,
      title: title || 'Untitled Note',
      content: content || '',
    });
    const populated = await Note.findById(note._id).populate('author', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { returnDocument: 'after' }
    ).populate('author', 'name email');
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
