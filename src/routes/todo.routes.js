const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");

const {
  createTodo,
  getTodos,
  getTodoById,
  updateTodo,
  deleteTodo,
} = require("../controllers/todo.controller");

// 🔐 protect ONLY todo routes
router.use(auth);

router.post("/", createTodo); 
router.get("/", getTodos);
router.get("/:id", getTodoById);
router.patch("/:id", updateTodo);
router.delete("/:id", deleteTodo);

module.exports = router;