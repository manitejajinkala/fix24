import express from 'express';
import { inMemoryDB, isMongoConnected } from '../services/dataStore.js';
import Issue from '../models/Issue.js';

const router = express.Router();

// 1. AI Vision Analyzer for uploaded civic photos
// Detects problem type, severity (1-10), estimated repair time, and auto-tags
router.post('/analyze-image', async (req, res) => {
  const { imageUrl, categoryHint } = req.body;

  // AI Vision heuristic / model simulation
  const url = (imageUrl || '').toLowerCase();
  
  let detectedCategory = categoryHint || 'Pothole';
  let severityScore = 7;
  let priority = 'HIGH';
  let detectedLabels = ['Asphalt Damage', 'Road Surface Fracture', 'Vehicle Hazard'];
  let aiSummary = 'Deep surface crater detected. High risk of two-wheeler skids and tire damage.';
  let estimatedFixTime = '4-6 hours';

  if (url.includes('street') || url.includes('light') || url.includes('dark') || categoryHint === 'Streetlight') {
    detectedCategory = 'Streetlight';
    severityScore = 6;
    priority = 'MEDIUM';
    detectedLabels = ['Non-functional luminaire', 'Dark zone', 'Pedestrian safety hazard'];
    aiSummary = 'Overhead LED fixture inactive. Creates a 50m blackout corridor for nighttime commuters.';
    estimatedFixTime = '2-4 hours';
  } else if (url.includes('garb') || url.includes('waste') || url.includes('trash') || categoryHint === 'Garbage') {
    detectedCategory = 'Garbage';
    severityScore = 8;
    priority = 'HIGH';
    detectedLabels = ['Solid waste accumulation', 'Public walkway obstruction', 'Odor / health risk'];
    aiSummary = 'Commercial solid waste overflow exceeding ~250kg. Blocking pedestrian walkway.';
    estimatedFixTime = '3-5 hours';
  } else if (url.includes('water') || url.includes('leak') || categoryHint === 'Water Leakage') {
    detectedCategory = 'Water Leakage';
    severityScore = 9;
    priority = 'CRITICAL';
    detectedLabels = ['Pressurized pipeline breach', 'Potable water loss', 'Subsurface erosion'];
    aiSummary = 'Continuous high-pressure water main rupture. Immediate municipal valve isolation recommended.';
    estimatedFixTime = '6-8 hours';
  } else if (url.includes('drain') || categoryHint === 'Drain Blockage') {
    detectedCategory = 'Drain Blockage';
    severityScore = 8;
    priority = 'HIGH';
    detectedLabels = ['Silt & debris blockage', 'Stormwater backflow risk', 'Structural cover broken'];
    aiSummary = 'Stormwater conduit clogged with construction runoff. Risk of road waterlogging.';
    estimatedFixTime = '4-6 hours';
  }

  return res.json({
    success: true,
    detectedCategory,
    severityScore,
    priority,
    confidence: '94.8%',
    detectedLabels,
    aiSummary,
    estimatedFixTime,
    suggestedTitle: `${priority} Severity: ${detectedCategory} on Ward Route`
  });
});

// 2. Proximity Duplicate Detection
// Finds issues of same category within given radius (meters)
router.post('/check-duplicate', async (req, res) => {
  const { latitude, longitude, category } = req.body;
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  let issuesList = [];
  if (isMongoConnected()) {
    issuesList = await Issue.find({ status: { $in: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'ESCALATED'] } });
  } else {
    issuesList = inMemoryDB.issues.filter(i => ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'ESCALATED'].includes(i.status));
  }

  // Haversine formula to compute distance in meters
  const nearbyDuplicates = issuesList.filter(issue => {
    if (category && issue.category !== category) return false;
    const [iLng, iLat] = issue.location.coordinates;
    const R = 6371e3; // Earth radius in metres
    const φ1 = (lat * Math.PI) / 180;
    const φ2 = (iLat * Math.PI) / 180;
    const Δφ = ((iLat - lat) * Math.PI) / 180;
    const Δλ = ((iLng - lng) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // in meters

    return distance <= 150; // Within 150 meters
  });

  return res.json({
    hasDuplicates: nearbyDuplicates.length > 0,
    duplicateCount: nearbyDuplicates.length,
    duplicates: nearbyDuplicates.map(d => ({
      _id: d._id,
      title: d.title,
      category: d.category,
      status: d.status,
      upvoteCount: d.upvoteCount || 0,
      address: d.location?.address
    }))
  });
});

// 3. AI Civic Assistant Chatbot
router.post('/chat', async (req, res) => {
  const { message, userRole } = req.body;
  const msg = (message || '').toLowerCase();

  let reply = '';
  let suggestedActions = [];

  if (msg.includes('how') && (msg.includes('report') || msg.includes('complaint'))) {
    reply = "To report an issue: 1. Click 'Report Problem' ➔ 2. Take or upload a photo ➔ 3. Confirm your GPS pin ➔ 4. Hit Submit. Our municipal field team is dispatched with a 24-hour SLA guarantee!";
    suggestedActions = ['Report a Pothole', 'Check 24h SLA Rules'];
  } else if (msg.includes('sla') || msg.includes('24') || msg.includes('escalat')) {
    reply = "Every complaint submitted on Fix24 starts a strict 24-Hour countdown. If a field team does not resolve the issue within 24 hours, the ticket is auto-escalated to CRITICAL priority and flagged directly to the Zonal Commissioner.";
    suggestedActions = ['View Live City Feed', 'View Escalated Tickets'];
  } else if (msg.includes('status') || msg.includes('track') || msg.includes('iss_')) {
    reply = "You can track real-time progress on any complaint in the 'My Complaints' or 'Live City Feed' tab. Once a worker uploads an 'After' photo, you'll be prompted to verify and rate the repair!";
    suggestedActions = ['My Complaints', 'Live City Feed'];
  } else if (msg.includes('pothole') || msg.includes('road')) {
    reply = "Road and pothole repairs in Ward 84 are managed by the Roads Rapid Response Unit (Lead: Ramesh Kumar). Current average fix time is ~8.5 hours.";
    suggestedActions = ['Report Pothole', 'View Roads Leaderboard'];
  } else if (msg.includes('garbage') || msg.includes('waste') || msg.includes('dump')) {
    reply = "Solid waste and illegal dumping are handled by the Sanitation Division (Lead: Suresh Patil). Garbage trucks and compactors are dispatched within 2 hours of complaint.";
    suggestedActions = ['Report Garbage Dump', 'Sanitation Schedule'];
  } else {
    reply = "Hello! I am your Fix24 Civic AI Assistant. I can help you report civic issues, track 24-hour SLA timers, check worker status, or answer questions about municipal services in Ward 84.";
    suggestedActions = ['How does the 24h SLA work?', 'Report a Problem', 'Check Ward 84 Performance'];
  }

  return res.json({
    reply,
    suggestedActions,
    timestamp: new Date().toISOString()
  });
});

export default router;
