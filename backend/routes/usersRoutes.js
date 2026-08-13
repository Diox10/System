const express = require('express');
const { body, param } = require('express-validator');
const validateRequest = require('../middleware/validateRequest');
const { authenticate, authorize } = require('../middleware/auth');
const users = require('../controllers/usersController');

const router = express.Router();

router.use(authenticate);

// list users (admin+)
router.get('/', authorize(['super_admin','hotel_admin','manager']), users.listUsers);

router.post('/', authorize(['super_admin','hotel_admin']), [
  body('username').notEmpty(),
  body('role').optional().isString(),
  body('email').optional().isEmail()
], validateRequest, users.createUser);

router.get('/:id', authorize(['super_admin','hotel_admin','manager']), [param('id').isInt()], validateRequest, users.getUser);

router.put('/:id', authorize(['super_admin','hotel_admin']), [param('id').isInt()], validateRequest, users.updateUser);

router.post('/:id/activate', authorize(['super_admin','hotel_admin']), [param('id').isInt()], validateRequest, users.activateUser);

router.post('/:id/deactivate', authorize(['super_admin','hotel_admin']), [param('id').isInt()], validateRequest, users.deactivateUser);

router.post('/:id/change-password', [param('id').isInt()], validateRequest, users.changePassword);

module.exports = router;
