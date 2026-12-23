

const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// 1. Add a new task
router.post("/", async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

 // 2. Task Summary API
router.get("/summary", async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({
      status: "Pending"
    });
    const inProgressTasks = await Task.countDocuments({
      status: "In Progress"
    });
    const completedTasks = await Task.countDocuments({
      status: "Completed"
    });

    res.json({
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// 2. Get, Search, Filter and Sort tasks
router.get("/", async (req, res) => {
  try {
    const { search, status, priority, sortBy, order } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } }
      ];
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const sort = {};

    if (sortBy) {
      sort[sortBy] = order === "desc" ? -1 : 1;
    }

    const tasks = await Task.find(filter).sort(sort);

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. Edit or Update a task
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Delete a task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
