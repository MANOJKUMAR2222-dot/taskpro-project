import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { createTask, updateTask } from '../services/api';

const AddTask = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const existingTask = location.state?.task;

  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'Pending',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (isEditing && existingTask) {
      setForm({
        title: existingTask.title,
        description: existingTask.description,
        status: existingTask.status,
      });
    }
  }, [isEditing, existingTask]);

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    else if (form.description.trim().length < 20)
      errs.description = 'Description must be at least 20 characters';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    try {
      setLoading(true);
      setApiError('');
      if (isEditing) {
        await updateTask(id, form);
      } else {
        await createTask(form);
      }
      navigate('/');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>{isEditing ? 'Edit Task' : 'Add New Task'}</h1>
          <p>{isEditing ? 'Update task details below' : 'Fill in the details to create a new task'}</p>
        </div>
        <button className="btn btn-outline" onClick={() => navigate('/')}>← Back</button>
      </div>

      <div className="form-card">
        {apiError && <div className="alert alert-error">{apiError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Task Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Build the login page"
            />
            {errors.title && <p className="form-error">{errors.title}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the task in detail (min 20 characters)"
              rows={5}
            />
            <div className="char-count">
              {form.description.length} chars
              {form.description.length < 20 && form.description.length > 0 && (
                <span style={{ color: 'var(--danger)' }}> ({20 - form.description.length} more needed)</span>
              )}
            </div>
            {errors.description && <p className="form-error">{errors.description}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              {isEditing && <option value="Completed">Completed</option>}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEditing ? 'Update Task' : 'Create Task'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTask;
