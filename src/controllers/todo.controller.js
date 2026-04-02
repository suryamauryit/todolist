const Todo = require("../models/Todo");
const mongoose = require("mongoose");

const User = require("../models/User"); 
// ✅ CREATE
const createTodo = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    if (dueDate && new Date(dueDate) < new Date()) {
      return res.status(400).json({
        message: "Due date must be in the future",
      });
    }

    const todo = await Todo.create({
      title,
      description,
      status,
      priority,
      dueDate,
      userId: req.user.id,
    });

    res.status(201).json(todo);
  } catch (err) {
     console.error("CREATE TODO ERROR:", err);
  res.status(500).json({ message: err.message });
   // res.status(500).json({ message: "Server error" });
  }
};

// ✅ GET ALL
const getTodos = async (req, res) => {
  try {
    let {
      status,
      priority,
      search,
      sortBy = "createdAt",
      order = "DESC",
      page = 1,
      limit = 20,
    } = req.query;

    page = Number(page);
    limit = Number(limit);

    const query = {
      userId: req.user.id,
      deletedAt: null,
    };

    if (status) {
      query.status = { $in: status.split(",") };
    }

    if (priority) {
      query.priority = priority;
    }

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const todos = await Todo.find(query)
      .sort({ [sortBy]: order === "ASC" ? 1 : -1 })
      .skip(skip)
      .limit(Math.min(limit, 100));

    const total = await Todo.countDocuments(query);

    res.json({
      data: todos,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ GET SINGLE
const getTodoById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const todo = await Todo.findOne({
      _id: req.params.id,
      userId: req.user.id,
      deletedAt: null,
    });

    if (!todo) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(todo);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ UPDATE
const updateTodo = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const allowedFields = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};

    for (let key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const todo = await Todo.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
        deletedAt: null,
      },
      updates,
      { new: true }
    );

    if (!todo) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(todo);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ DELETE (soft)
const deleteTodo = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const todo = await Todo.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      { deletedAt: new Date() }
    );

    if (!todo) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(204).send();
  } catch (err) {
     console.error("CREATE TODO ERROR:", err);  
  res.status(500).json({ message: err.message });
  //  res.status(500).json({ message: "Server error" });
  }
};

// ✅ EXPORT (single clean export)
module.exports = {
  createTodo,
  getTodos,
  getTodoById,
  updateTodo,
  deleteTodo,
};