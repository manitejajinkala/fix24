import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { inMemoryDB, isMongoConnected } from '../services/dataStore.js';

// Department mapping based on civic category
const CATEGORY_DEPARTMENT_MAP = {
  'Pothole': 'Roads',
  'Drain Blockage': 'Roads',
  'Streetlight': 'Electricity',
  'Traffic Signal': 'Electricity',
  'Garbage': 'Sanitation',
  'Public Toilet': 'Sanitation',
  'Water Leakage': 'Water',
  'Other': 'General'
};

// Default sample photos if user submits without uploading a custom photo
const DEFAULT_CATEGORY_IMAGES = {
  'Pothole': 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
  'Streetlight': 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80',
  'Garbage': 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
  'Water Leakage': 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=600&q=80',
  'Drain Blockage': 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80',
  'Traffic Signal': 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
  'Public Toilet': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
  'Other': 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=600&q=80'
};

// @desc Report a new civic issue
// @route POST /api/issues
export const createIssue = async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, address, ward, priority, imageUrl } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required' });
    }

    const lat = parseFloat(latitude) || 12.9716;
    const lng = parseFloat(longitude) || 77.5946;
    const dept = CATEGORY_DEPARTMENT_MAP[category] || 'General';

    // Collect uploaded image URLs
    let beforeImages = [];
    if (req.files && req.files.length > 0) {
      beforeImages = req.files.map(f => `/uploads/${f.filename}`);
    } else if (imageUrl) {
      beforeImages = [imageUrl];
    } else {
      beforeImages = [DEFAULT_CATEGORY_IMAGES[category] || DEFAULT_CATEGORY_IMAGES['Other']];
    }

    const now = new Date();
    const slaExpiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24-hour SLA

    const issueData = {
      title,
      description,
      category,
      department: dept,
      priority: priority || 'MEDIUM',
      status: 'REPORTED',
      location: {
        type: 'Point',
        coordinates: [lng, lat],
        address: address || 'Indiranagar, Bengaluru',
        ward: ward || 'Ward 84 - Indiranagar'
      },
      reportedBy: req.user._id,
      images: {
        before: beforeImages,
        after: []
      },
      slaExpiresAt,
      upvotes: [],
      upvoteCount: 0,
      timeline: [
        {
          status: 'REPORTED',
          action: 'Issue reported with GPS coordinates',
          performedBy: req.user.name || 'Citizen',
          timestamp: now
        }
      ]
    };

    if (isMongoConnected()) {
      const issue = await Issue.create(issueData);
      const populated = await Issue.findById(issue._id).populate('reportedBy', 'name email avatar');
      return res.status(201).json(populated);
    } else {
      const newIssue = {
        _id: 'iss_' + Date.now(),
        ...issueData,
        reportedBy: {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          avatar: req.user.avatar
        },
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };
      inMemoryDB.issues.unshift(newIssue);
      return res.status(201).json(newIssue);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create issue', error: error.message });
  }
};

// @desc Get all issues with filters
// @route GET /api/issues
export const getIssues = async (req, res) => {
  try {
    const { status, category, department, ward, reportedBy, assignedTo, search } = req.query;

    if (isMongoConnected()) {
      let query = {};
      if (status) query.status = status;
      if (category) query.category = category;
      if (department) query.department = department;
      if (ward) query['location.ward'] = new RegExp(ward, 'i');
      if (reportedBy) query.reportedBy = reportedBy;
      if (assignedTo) query.assignedTo = assignedTo;
      if (search) {
        query.$or = [
          { title: new RegExp(search, 'i') },
          { description: new RegExp(search, 'i') },
          { 'location.address': new RegExp(search, 'i') }
        ];
      }

      const issues = await Issue.find(query)
        .populate('reportedBy', 'name email avatar')
        .populate('assignedTo', 'name email phone avatar department')
        .sort({ createdAt: -1 });

      return res.json(issues);
    } else {
      let results = [...inMemoryDB.issues];

      if (status) results = results.filter(i => i.status === status);
      if (category) results = results.filter(i => i.category === category);
      if (department) results = results.filter(i => i.department === department);
      if (reportedBy) results = results.filter(i => String(i.reportedBy?._id || i.reportedBy) === String(reportedBy));
      if (assignedTo) results = results.filter(i => String(i.assignedTo?._id || i.assignedTo) === String(assignedTo));
      if (search) {
        const s = search.toLowerCase();
        results = results.filter(i => 
          i.title?.toLowerCase().includes(s) || 
          i.description?.toLowerCase().includes(s) || 
          i.location?.address?.toLowerCase().includes(s)
        );
      }

      return res.json(results);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch issues', error: error.message });
  }
};

// @desc Get single issue
// @route GET /api/issues/:id
export const getIssueById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const issue = await Issue.findById(id)
        .populate('reportedBy', 'name email avatar phone')
        .populate('assignedTo', 'name email phone avatar department');

      if (!issue) return res.status(404).json({ message: 'Issue not found' });
      return res.json(issue);
    } else {
      const issue = inMemoryDB.issues.find(i => String(i._id) === String(id));
      if (!issue) return res.status(404).json({ message: 'Issue not found' });
      return res.json(issue);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving issue', error: error.message });
  }
};

// @desc Upvote issue ("I have this issue too")
// @route POST /api/issues/:id/upvote
export const upvoteIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (isMongoConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      const hasUpvoted = issue.upvotes.includes(userId);
      if (hasUpvoted) {
        issue.upvotes = issue.upvotes.filter(u => String(u) !== String(userId));
        issue.upvoteCount = Math.max(0, issue.upvoteCount - 1);
      } else {
        issue.upvotes.push(userId);
        issue.upvoteCount += 1;
      }
      await issue.save();
      return res.json({ upvoteCount: issue.upvoteCount, hasUpvoted: !hasUpvoted });
    } else {
      const issue = inMemoryDB.issues.find(i => String(i._id) === String(id));
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      if (!issue.upvotes) issue.upvotes = [];
      const index = issue.upvotes.findIndex(u => String(u) === String(userId));
      let hasUpvoted = false;

      if (index > -1) {
        issue.upvotes.splice(index, 1);
        issue.upvoteCount = Math.max(0, (issue.upvoteCount || 1) - 1);
      } else {
        issue.upvotes.push(userId);
        issue.upvoteCount = (issue.upvoteCount || 0) + 1;
        hasUpvoted = true;
      }

      return res.json({ upvoteCount: issue.upvoteCount, hasUpvoted });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Upvote action failed', error: error.message });
  }
};

// @desc Worker starts working on issue
// @route PATCH /api/issues/:id/start
export const startWork = async (req, res) => {
  try {
    const { id } = req.params;
    const now = new Date();

    if (isMongoConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      issue.status = 'IN_PROGRESS';
      issue.timeline.push({
        status: 'IN_PROGRESS',
        action: 'Field Worker arrived on site and started work',
        performedBy: req.user.name,
        timestamp: now
      });

      await issue.save();
      return res.json(issue);
    } else {
      const issue = inMemoryDB.issues.find(i => String(i._id) === String(id));
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      issue.status = 'IN_PROGRESS';
      if (!issue.timeline) issue.timeline = [];
      issue.timeline.push({
        status: 'IN_PROGRESS',
        action: 'Field Worker arrived on site and started work',
        performedBy: req.user.name,
        timestamp: now.toISOString()
      });

      return res.json(issue);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Status update failed', error: error.message });
  }
};

// @desc Worker marks issue as resolved with "After" photo
// @route POST /api/issues/:id/resolve
export const resolveIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolutionNotes, afterImageUrl } = req.body;
    const now = new Date();

    let afterImages = [];
    if (req.files && req.files.length > 0) {
      afterImages = req.files.map(f => `/uploads/${f.filename}`);
    } else if (afterImageUrl) {
      afterImages = [afterImageUrl];
    } else {
      afterImages = ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80'];
    }

    if (isMongoConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      issue.status = 'RESOLVED';
      issue.resolvedAt = now;
      issue.resolutionNotes = resolutionNotes || 'Repairs completed by Municipal Field Team.';
      issue.images.after = afterImages;
      issue.timeline.push({
        status: 'RESOLVED',
        action: 'Resolution completed with proof photo uploaded',
        performedBy: req.user.name,
        timestamp: now,
        notes: resolutionNotes
      });

      await issue.save();
      return res.json(issue);
    } else {
      const issue = inMemoryDB.issues.find(i => String(i._id) === String(id));
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      issue.status = 'RESOLVED';
      issue.resolvedAt = now.toISOString();
      issue.resolutionNotes = resolutionNotes || 'Repairs completed by Municipal Field Team.';
      if (!issue.images) issue.images = { before: [], after: [] };
      issue.images.after = afterImages;

      if (!issue.timeline) issue.timeline = [];
      issue.timeline.push({
        status: 'RESOLVED',
        action: 'Resolution completed with proof photo uploaded',
        performedBy: req.user.name,
        timestamp: now.toISOString(),
        notes: resolutionNotes
      });

      return res.json(issue);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Failed to resolve issue', error: error.message });
  }
};

// @desc Citizen verifies resolution and rates the work
// @route POST /api/issues/:id/verify
export const verifyIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved, rating, feedback } = req.body;
    const now = new Date();

    if (isMongoConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      if (approved) {
        issue.status = 'VERIFIED';
        issue.verifiedAt = now;
        issue.rating = Number(rating) || 5;
        issue.citizenFeedback = feedback || 'Work verified and approved by citizen.';
        issue.timeline.push({
          status: 'VERIFIED',
          action: `Citizen approved fix with ${issue.rating}★ rating`,
          performedBy: req.user.name,
          timestamp: now
        });
      } else {
        // Re-open if citizen rejects fix
        issue.status = 'IN_PROGRESS';
        issue.timeline.push({
          status: 'REOPENED',
          action: 'Citizen rejected resolution - Re-assigned for rework',
          performedBy: req.user.name,
          timestamp: now,
          notes: feedback
        });
      }

      await issue.save();
      return res.json(issue);
    } else {
      const issue = inMemoryDB.issues.find(i => String(i._id) === String(id));
      if (!issue) return res.status(404).json({ message: 'Issue not found' });

      if (approved) {
        issue.status = 'VERIFIED';
        issue.verifiedAt = now.toISOString();
        issue.rating = Number(rating) || 5;
        issue.citizenFeedback = feedback || 'Work verified and approved by citizen.';
        if (!issue.timeline) issue.timeline = [];
        issue.timeline.push({
          status: 'VERIFIED',
          action: `Citizen approved fix with ${issue.rating}★ rating`,
          performedBy: req.user.name,
          timestamp: now.toISOString()
        });
      } else {
        issue.status = 'IN_PROGRESS';
        if (!issue.timeline) issue.timeline = [];
        issue.timeline.push({
          status: 'REOPENED',
          action: 'Citizen rejected resolution - Re-assigned for rework',
          performedBy: req.user.name,
          timestamp: now.toISOString(),
          notes: feedback
        });
      }

      return res.json(issue);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Verification failed', error: error.message });
  }
};
