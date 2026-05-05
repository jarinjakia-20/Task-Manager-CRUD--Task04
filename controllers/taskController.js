const db = require("../db/connection");

exports.createTask = async (req, res) => {
    const { title, description } = req.body;

    if (!title || title.trim() === "") {
    return res.status(400).json({ message: "Title is required" });
    }

    try {
    const [result] = await db.query(
        "INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)",
        [req.user.id, title.trim(), description || null]
    );

    res.status(201).json({
        message: "Task created successfully",
        taskId: result.insertId,
    });
    } catch (err) {
    res.status(500).json({ message: "Error creating task" });
    }
};

exports.getMyTasks = async (req, res) => {
    try {
    const [tasks] = await db.query(
        "SELECT id, title, description, status, created_at FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
        [req.user.id]
    );

    res.status(200).json({
        total: tasks.length,
        tasks,
    });
    } catch (err) {
    res.status(500).json({ message: "Error fetching tasks" });
    }
};

exports.updateTask = async (req, res) => {
    const { title, description, status } = req.body;
    const taskId = req.params.id;

    const allowedStatuses = ["pending", "in_progress", "completed"];

    if (status && !allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
    }

    try {
    const [result] = await db.query(
        `UPDATE tasks SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        status = COALESCE(?, status)
        WHERE id = ? AND user_id = ?`,
        [title || null, description || null, status || null, taskId, req.user.id]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task updated successfully" });
    } catch (err) {
    res.status(500).json({ message: "Error updating task" });
    }
};

exports.deleteTask = async (req, res) => {
    const taskId = req.params.id;

    try {
    const [result] = await db.query(
        "DELETE FROM tasks WHERE id = ? AND user_id = ?",
        [taskId, req.user.id]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
    } catch (err) {
    res.status(500).json({ message: "Error deleting task" });
    }
};

exports.getAllTasks = async (req, res) => {
    try {
    const [tasks] = await db.query(
        `SELECT 
        t.id, t.title, t.description, t.status, t.created_at,
        u.username AS owner
        FROM tasks t
        JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC`
    );

    res.status(200).json({
        total: tasks.length,
        tasks,
    });
    } catch (err) {
    res.status(500).json({ message: "Error fetching all tasks" });
    }
};