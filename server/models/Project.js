const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    techStack: { type: String, default: 'MERN Stack' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isPublic: { type: Boolean, default: false },
    publicSlug: { type: String, unique: true, sparse: true },
    readme: { type: String, default: '# Project README\n\nGenerate or write your project documentation here.' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
