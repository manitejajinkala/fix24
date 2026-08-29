import cron from 'node-cron';
import Issue from '../models/Issue.js';
import { inMemoryDB, isMongoConnected } from './dataStore.js';

export const runSLACheck = async () => {
  const now = new Date();
  let escalatedCount = 0;

  if (isMongoConnected()) {
    const overdueIssues = await Issue.find({
      status: { $in: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS'] },
      slaExpiresAt: { $lt: now },
      isEscalated: false
    });

    for (const issue of overdueIssues) {
      issue.status = 'ESCALATED';
      issue.isEscalated = true;
      issue.priority = 'CRITICAL';
      issue.timeline.push({
        status: 'ESCALATED',
        action: 'SLA 24-Hour Timer Expired - Auto Escalated to Zonal Commissioner',
        performedBy: 'SLA 24 Engine',
        timestamp: new Date()
      });
      await issue.save();
      escalatedCount++;
    }
  } else {
    inMemoryDB.issues.forEach(issue => {
      if (
        ['REPORTED', 'ASSIGNED', 'IN_PROGRESS'].includes(issue.status) &&
        new Date(issue.slaExpiresAt) < now &&
        !issue.isEscalated
      ) {
        issue.status = 'ESCALATED';
        issue.isEscalated = true;
        issue.priority = 'CRITICAL';
        if (!issue.timeline) issue.timeline = [];
        issue.timeline.push({
          status: 'ESCALATED',
          action: 'SLA 24-Hour Timer Expired - Auto Escalated to Zonal Commissioner',
          performedBy: 'SLA 24 Engine',
          timestamp: new Date().toISOString()
        });
        escalatedCount++;
      }
    });
  }

  if (escalatedCount > 0) {
    console.log(`🚨 [SLA Engine] Auto-escalated ${escalatedCount} overdue issues to CRITICAL status.`);
  }

  return escalatedCount;
};

// Run every 2 minutes
export const initSLACron = () => {
  cron.schedule('*/2 * * * *', async () => {
    try {
      await runSLACheck();
    } catch (err) {
      console.error('Error running SLA cron:', err.message);
    }
  });
  console.log('⏱️ SLA 24-Hour Escalation Cron Job initialized (runs every 2 mins).');
};
