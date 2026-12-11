const { body, param, query } = require('express-validator');
const express = require('express');
const {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} = require('../controllers/projectController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
const projectIdRule = () => param('projectId').isMongoId();

router.use(authenticate);
router.get('/', validate([query('search').optional().trim().isLength({ max: 100 })]), listProjects);
router.post('/', validate([
  body('name').isString().trim().isLength({ min: 1, max: 120 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
]), createProject);
router.get('/:projectId', validate([projectIdRule()]), getProject);
router.patch('/:projectId', validate([
  projectIdRule(),
  body().custom((_, { req }) => {
    if (!['name', 'description'].some((key) => req.body[key] !== undefined)) {
      throw new Error('Provide a project name or description to update.');
    }
    return true;
  }),
  body('name').optional().isString().trim().isLength({ min: 1, max: 120 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
]), updateProject);
router.delete('/:projectId', validate([projectIdRule()]), deleteProject);

module.exports = router;
