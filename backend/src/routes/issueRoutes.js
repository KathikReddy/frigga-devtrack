const { body, param, query } = require('express-validator');
const express = require('express');
const {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
} = require('../models/Issue');
const {
  createIssue,
  deleteIssue,
  getIssue,
  listIssues,
  updateIssue,
} = require('../controllers/issueController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
const issueIdRule = () => param('issueId').isMongoId();
const projectIdRule = () => body('projectId').isMongoId();
const listRules = [
  query('projectId').optional().isMongoId(),
  query('status').optional().isIn(ISSUE_STATUSES),
  query('priority').optional().isIn(ISSUE_PRIORITIES),
  query('type').optional().isIn(ISSUE_TYPES),
  query('search').optional().trim().isLength({ max: 100 }),
  query('dueBefore').optional().isISO8601(),
  query('dueAfter').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

router.use(authenticate);
router.get('/', validate(listRules), listIssues);
router.post('/', validate([
  projectIdRule(),
  body('title').isString().trim().isLength({ min: 1, max: 200 }),
  body('description').optional().isString().trim().isLength({ max: 5000 }),
  body('type').optional().isIn(ISSUE_TYPES),
  body('priority').optional().isIn(ISSUE_PRIORITIES),
  body('status').optional().isIn(ISSUE_STATUSES),
  body('dueDate').optional({ nullable: true }).isISO8601().toDate(),
]), createIssue);
router.get('/:issueId', validate([issueIdRule()]), getIssue);
router.patch('/:issueId', validate([
  issueIdRule(),
  body().custom((_, { req }) => {
    const allowed = ['projectId', 'title', 'description', 'type', 'priority', 'status', 'dueDate'];
    if (!allowed.some((field) => req.body[field] !== undefined)) {
      throw new Error('Provide an issue field to update.');
    }
    return true;
  }),
  body('projectId').optional().isMongoId(),
  body('title').optional().isString().trim().isLength({ min: 1, max: 200 }),
  body('description').optional().isString().trim().isLength({ max: 5000 }),
  body('type').optional().isIn(ISSUE_TYPES),
  body('priority').optional().isIn(ISSUE_PRIORITIES),
  body('status').optional().isIn(ISSUE_STATUSES),
  body('dueDate').optional({ nullable: true }).isISO8601().toDate(),
]), updateIssue);
router.delete('/:issueId', validate([issueIdRule()]), deleteIssue);

module.exports = router;
