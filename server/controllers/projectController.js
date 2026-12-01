const crypto = require('crypto');
const Project = require('../models/Project');
const User = require('../models/User');
const Note = require('../models/Note');
const File = require('../models/File');

exports.createProject = async (req, res) => {
  try {
    const { title, description, techStack } = req.body;
    if (!title) return res.status(400).json({ message: 'Project title is required' });

    const project = await Project.create({
      title,
      description,
      techStack,
      owner: req.user._id,
      members: [req.user._id],
    });

    const populated = await Project.findById(project._id).populate('owner members', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate('owner members', 'name email')
      .sort({ updatedAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('owner members', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some((m) => m._id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { email } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the project owner can add members' });
    }

    const userToAdd = await User.findOne({ email: email.toLowerCase().trim() });
    if (!userToAdd) return res.status(404).json({ message: 'No registered user found with that email' });

    if (project.members.includes(userToAdd._id)) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    project.members.push(userToAdd._id);
    await project.save();

    const updated = await Project.findById(project._id).populate('owner members', 'name email');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.togglePublic = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can change visibility' });
    }

    project.isPublic = !project.isPublic;
    if (project.isPublic && !project.publicSlug) {
      const slugBase = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      project.publicSlug = `${slugBase}-${crypto.randomBytes(3).toString('hex')}`;
    }

    await project.save();
    const updated = await Project.findById(project._id).populate('owner members', 'name email');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateReadme = async (req, res) => {
  try {
    const { readme } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.readme = readme;
    await project.save();
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPublicProject = async (req, res) => {
  try {
    const project = await Project.findOne({ publicSlug: req.params.slug, isPublic: true }).populate(
      'owner members',
      'name email'
    );
    if (!project) return res.status(404).json({ message: 'Public project not found or is private' });

    const notes = await Note.find({ project: project._id }).populate('author', 'name');
    const files = await File.find({ project: project._id }).populate('uploadedBy', 'name');

    res.json({ project, notes, files });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
