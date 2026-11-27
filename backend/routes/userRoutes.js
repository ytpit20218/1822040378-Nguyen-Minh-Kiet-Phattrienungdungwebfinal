const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  toggleLockUser,
  updateUserRole,
  deleteUser
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect, authorize('admin'));

router.get('/', getAllUsers);
router.put('/:id/toggle-lock', toggleLockUser);
router.put('/:id/role', updateUserRole);
router.delete('/:id', deleteUser);

module.exports = router;
