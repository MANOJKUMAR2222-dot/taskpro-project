const db = require('../config/database');

const getAllTasks = async (req, res) => {
  const { status, search, page = 1, limit = 10, sort = 'desc' } = req.query;
  const userId = req.user.id;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const sortOrder = sort === 'asc' ? 'ASC' : 'DESC';

  let where = 'WHERE user_id = ?';
  const params = [userId];
  const countParams = [userId];

  if (status && status !== 'All') {
    where += ' AND status = ?';
    params.push(status);
    countParams.push(status);
  }

  if (search) {
    where += ' AND (title LIKE ? OR description LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s);
    countParams.push(s, s);
  }

  const countResult = await db.get(`SELECT COUNT(*) as total FROM tasks ${where}`, countParams);
  const total = countResult?.total ?? 0;

  const taskParams = [...params, parseInt(limit), offset];
  const tasks = await db.all(
    `SELECT * FROM tasks ${where} ORDER BY created_at ${sortOrder} LIMIT ? OFFSET ?`,
    taskParams
  );

  res.json({
    success: true,
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    }
  });
};

const createTask = async (req, res) => {
  const { title, description, status = 'Pending' } = req.body;
  const userId = req.user.id;

  if (!title || !title.trim()) return res.status(400).json({ success: false, message: 'Title is required' });
  if (!description || description.trim().length < 20) return res.status(400).json({ success: false, message: 'Description must be at least 20 characters' });

  const validStatuses = ['Pending', 'In Progress', 'Completed'];
  if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });

  const result = await db.run(
    'INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)',
    [title.trim(), description.trim(), status, userId]
  );

  const task = await db.get('SELECT * FROM tasks WHERE id = ?', [result.lastInsertRowid]);
  res.status(201).json({ success: true, message: 'Task created successfully', task });
};

const updateTask = async (req, res) => {
  const { id } = req.params;
  const { status, title, description } = req.body;
  const userId = req.user.id;

  const task = await db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

  const validStatuses = ['Pending', 'In Progress', 'Completed'];
  const newStatus = status || task.status;
  if (!validStatuses.includes(newStatus)) return res.status(400).json({ success: false, message: 'Invalid status' });

  const newTitle = title || task.title;
  const newDescription = description || task.description;

  if (description && description.trim().length < 20) {
    return res.status(400).json({ success: false, message: 'Description must be at least 20 characters' });
  }

  await db.run(
    'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ? AND user_id = ?',
    [newTitle, newDescription, newStatus, id, userId]
  );

  const updated = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);
  res.json({ success: true, message: 'Task updated successfully', task: updated });
};

const deleteTask = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const task = await db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

  await db.run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  res.json({ success: true, message: 'Task deleted successfully' });
};

const getStats = async (req, res) => {
  const userId = req.user.id;

  const total = (await db.get('SELECT COUNT(*) as c FROM tasks WHERE user_id = ?', [userId]))?.c ?? 0;
  const pending = (await db.get("SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND status = 'Pending'", [userId]))?.c ?? 0;
  const inProgress = (await db.get("SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND status = 'In Progress'", [userId]))?.c ?? 0;
  const completed = (await db.get("SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND status = 'Completed'", [userId]))?.c ?? 0;

  res.json({ success: true, stats: { total, pending, inProgress, completed } });
};

module.exports = { getAllTasks, createTask, updateTask, deleteTask, getStats };
