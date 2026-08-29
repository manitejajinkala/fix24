import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { inMemoryDB, isMongoConnected } from '../services/dataStore.js';
import { runSLACheck } from '../services/slaCronService.js';

// @desc Get High-Level Municipal Dashboard KPIs
// @route GET /api/admin/kpis
export const getKPIs = async (req, res) => {
  try {
    let allIssues = [];
    if (isMongoConnected()) {
      allIssues = await Issue.find({});
    } else {
      allIssues = inMemoryDB.issues;
    }

    const total = allIssues.length;
    const resolved = allIssues.filter(i => i.status === 'RESOLVED' || i.status === 'VERIFIED').length;
    const inProgress = allIssues.filter(i => i.status === 'IN_PROGRESS' || i.status === 'ASSIGNED').length;
    const reported = allIssues.filter(i => i.status === 'REPORTED').length;
    const escalated = allIssues.filter(i => i.status === 'ESCALATED' || i.isEscalated).length;

    // Calculate 24h SLA compliance %
    const resolvedOnTime = allIssues.filter(i => {
      if (!i.resolvedAt) return false;
      return new Date(i.resolvedAt) <= new Date(i.slaExpiresAt);
    }).length;

    const complianceRate = resolved > 0 
      ? Math.round((resolvedOnTime / resolved) * 100) 
      : 100;

    // Category breakdown
    const categoryCount = {};
    allIssues.forEach(i => {
      categoryCount[i.category] = (categoryCount[i.category] || 0) + 1;
    });

    return res.json({
      total,
      resolved,
      inProgress,
      reported,
      escalated,
      complianceRate,
      categoryCount,
      activeComplaints: reported + inProgress + escalated
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to compute KPIs', error: error.message });
  }
};

// @desc Assign Issue to a Field Worker
// @route POST /api/admin/assign
export const assignWorker = async (req, res) => {
  try {
    const { issueId, workerId } = req.body;
    const now = new Date();

    if (!issueId || !workerId) {
      return res.status(400).json({ message: 'Issue ID and Worker ID are required' });
    }

    if (isMongoConnected()) {
      const issue = await Issue.findById(issueId);
      const worker = await User.findById(workerId);

      if (!issue) return res.status(404).json({ message: 'Issue not found' });
      if (!worker) return res.status(404).json({ message: 'Worker not found' });

      issue.assignedTo = worker._id;
      issue.status = 'ASSIGNED';
      issue.timeline.push({
        status: 'ASSIGNED',
        action: `Assigned to ${worker.name} (${worker.department} Team)`,
        performedBy: req.user?.name || 'Municipal Admin',
        timestamp: now
      });

      await issue.save();
      return res.json(issue);
    } else {
      const issue = inMemoryDB.issues.find(i => String(i._id) === String(issueId));
      const worker = inMemoryDB.users.find(u => String(u._id) === String(workerId));

      if (!issue) return res.status(404).json({ message: 'Issue not found' });
      if (!worker) return res.status(404).json({ message: 'Worker not found' });

      issue.assignedTo = worker;
      issue.status = 'ASSIGNED';
      if (!issue.timeline) issue.timeline = [];
      issue.timeline.push({
        status: 'ASSIGNED',
        action: `Assigned to ${worker.name} (${worker.department} Team)`,
        performedBy: req.user?.name || 'Municipal Admin',
        timestamp: now.toISOString()
      });

      return res.json(issue);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Assignment failed', error: error.message });
  }
};

// @desc Get List of Available Field Workers
// @route GET /api/admin/workers
export const getWorkers = async (req, res) => {
  try {
    const { department } = req.query;

    if (isMongoConnected()) {
      const query = { role: 'worker' };
      if (department) query.department = department;
      const workers = await User.find(query).select('-password');
      return res.json(workers);
    } else {
      let workers = inMemoryDB.users.filter(u => u.role === 'worker');
      if (department) workers = workers.filter(w => w.department === department);
      return res.json(workers);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve workers' });
  }
};

// @desc Get Geospatial Heatmap Points
// @route GET /api/admin/heatmap
export const getHeatmapData = async (req, res) => {
  try {
    let allIssues = [];
    if (isMongoConnected()) {
      allIssues = await Issue.find({}).select('location category priority status');
    } else {
      allIssues = inMemoryDB.issues;
    }

    const points = allIssues.map(i => {
      const [lng, lat] = i.location.coordinates;
      let intensity = 0.5;
      if (i.priority === 'CRITICAL' || i.status === 'ESCALATED') intensity = 1.0;
      else if (i.priority === 'HIGH') intensity = 0.8;
      else if (i.priority === 'MEDIUM') intensity = 0.5;
      else intensity = 0.3;

      return {
        lat,
        lng,
        intensity,
        title: i.title,
        category: i.category,
        status: i.status
      };
    });

    return res.json(points);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch heatmap data' });
  }
};

// @desc Manually trigger SLA 24h escalation check
// @route POST /api/admin/trigger-sla-check
export const triggerSLACheck = async (req, res) => {
  try {
    const escalated = await runSLACheck();
    return res.json({ message: 'SLA check executed successfully', escalatedCount: escalated });
  } catch (error) {
    return res.status(500).json({ message: 'SLA trigger failed', error: error.message });
  }
};
