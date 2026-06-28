import React from 'react';
import { useNavigate } from 'react-router-dom';

const TaskCard = ({ task, onComplete, onDelete }) => {
  const navigate = useNavigate();

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  const statusClass = task.status.replace(' ', '-');

  return (
    <div className={`task-card status-${statusClass}`}>
      <div className="task-header">
        <h3 className={`task-title ${task.status === 'Completed' ? 'done' : ''}`}>
          {task.title}
        </h3>
        <span className={`status-badge status-${statusClass}`}>{task.status}</span>
      </div>

      <p className="task-description">
        {task.description.length > 120
          ? task.description.substring(0, 120) + '...'
          : task.description}
      </p>

      <div className="task-date">📅 {formatDate(task.created_at)}</div>

      <div className="task-actions">
        {task.status !== 'Completed' && (
          <button
            className="btn btn-success btn-sm"
            onClick={() => onComplete(task.id)}
          >
            ✓ Complete
          </button>
        )}
        <button
          className="btn btn-outline btn-sm"
          onClick={() => navigate(`/edit-task/${task.id}`, { state: { task } })}
        >
          ✏️ Edit
        </button>
        <button
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(task.id)}
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
