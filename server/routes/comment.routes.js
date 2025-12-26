const express = require('express');
const {
  getComments,
  addComment,
  deleteComment
} = require('../controllers/comment.controller');

const router = express.Router({ mergeParams: true });

const { protect } = require('../middlewares/auth');

router.route('/')
  .get(getComments)
  .post(protect, addComment);

router.route('/:id')
  .delete(protect, deleteComment);

module.exports = router;
