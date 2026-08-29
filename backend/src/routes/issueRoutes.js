import express from 'express';
import { 
  createIssue, 
  getIssues, 
  getIssueById, 
  upvoteIssue, 
  startWork, 
  resolveIssue, 
  verifyIssue 
} from '../controllers/issueController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public & Citizen routes
router.get('/', getIssues);
router.get('/:id', getIssueById);
router.post('/', protect, upload.array('images', 5), createIssue);
router.post('/:id/upvote', protect, upvoteIssue);

// Field Worker routes
router.patch('/:id/start', protect, authorize('worker', 'admin'), startWork);
router.post('/:id/resolve', protect, authorize('worker', 'admin'), upload.array('afterImages', 5), resolveIssue);

// Citizen Verification route
router.post('/:id/verify', protect, verifyIssue);

export default router;
