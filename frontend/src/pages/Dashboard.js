import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getTasks, updateTask, deleteTask, getStats } from '../services/api';
import TaskCard from '../components/TaskCard';
import StatsCards from '../components/StatsCards';

const FILTERS = ['All', 'Pending', 'In Progress', 'Completed'];

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const res = await getStats();
      setStats(res.data.stats);
    } catch {
      // non-critical
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: 9, sort };
      if (filter !== 'All') params.status = filter;
      if (search) params.search = search;
      const res = await getTasks(params);
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filter, search, sort, page]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { setPage(1); }, [filter, search, sort]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleComplete = async (id) => {
    try {
      await updateTask(id, { status: 'Completed' });
      fetchTasks();
      fetchStats();
    } catch {
      setError('Failed to update task.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteTask(id);
      fetchTasks();
      fetchStats();
    } catch {
      setError('Failed to delete task.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p>Manage and track your project tasks</p>
        </div>
        <Link to="/add-task" className="btn btn-primary">+ New Task</Link>
      </div>

      <StatsCards stats={stats} loading={statsLoading} />

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-overlay"><div className="spinner"></div></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No tasks found</h3>
          <p>{search || filter !== 'All' ? 'Try adjusting your filters.' : 'Get started by creating your first task!'}</p>
          {!search && filter === 'All' && (
            <Link to="/add-task" className="btn btn-primary">+ Add Task</Link>
          )}
        </div>
      ) : (
        <>
          <div className="tasks-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
              >‹</button>

              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`page-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >{p}</button>
              ))}

              <button
                className="page-btn"
                onClick={() => setPage((p) => p + 1)}
                disabled={page === pagination.totalPages}
              >›</button>
              <span className="page-info">
                Page {page} of {pagination.totalPages} ({pagination.total} tasks)
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
