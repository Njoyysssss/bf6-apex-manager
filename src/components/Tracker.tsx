import { useState } from 'react';
import type { AppStore } from '../store';
import type { Task, TaskStatus } from '../types';
import { IconCheck, IconPlus } from './Icons';

export function Tracker({ store }: { store: AppStore }) {
  const { activeProfile, updateTask, addTask } = store;
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'Custom',
    status: 'not_started' as TaskStatus,
    priority: 2,
    actionableTodo: '',
  });

  if (!activeProfile) return <div className="empty">No active profile</div>;

  const tasks = activeProfile.tasks.filter((t) => filter === 'all' || t.status === filter);
  const counts = {
    all: activeProfile.tasks.length,
    not_started: activeProfile.tasks.filter((t) => t.status === 'not_started').length,
    in_progress: activeProfile.tasks.filter((t) => t.status === 'in_progress').length,
    completed: activeProfile.tasks.filter((t) => t.status === 'completed').length,
  };

  const cycleStatus = (t: Task) => {
    const order: TaskStatus[] = ['not_started', 'in_progress', 'completed'];
    const next = order[(order.indexOf(t.status) + 1) % order.length];
    updateTask({
      ...t,
      status: next,
      completedAt: next === 'completed' ? Date.now() : undefined,
    });
  };

  const handleAdd = () => {
    if (!newTask.title.trim()) return;
    addTask(newTask);
    setNewTask({
      title: '',
      description: '',
      category: 'Custom',
      status: 'not_started',
      priority: 2,
      actionableTodo: '',
    });
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="tabs" style={{ marginBottom: 0, border: 'none' }}>
          {(['all', 'not_started', 'in_progress', 'completed'] as const).map((f) => (
            <button
              key={f}
              className={`tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f.replace('_', ' ')} ({counts[f]})
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <IconPlus /> Add Task
        </button>
      </div>

      {showAdd && (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <div className="card-title" style={{ marginBottom: 12 }}>New Task</div>
          <div className="grid-2">
            <div className="form-row">
              <label className="label">Title</label>
              <input className="input" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
            </div>
            <div className="form-row">
              <label className="label">Category</label>
              <input className="input" value={newTask.category} onChange={(e) => setNewTask({ ...newTask, category: e.target.value })} />
            </div>
            <div className="form-row" style={{ gridColumn: '1 / -1' }}>
              <label className="label">Description</label>
              <input className="input" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} />
            </div>
            <div className="form-row" style={{ gridColumn: '1 / -1' }}>
              <label className="label">Actionable To-Do</label>
              <input className="input" value={newTask.actionableTodo} onChange={(e) => setNewTask({ ...newTask, actionableTodo: e.target.value })} placeholder="Concrete next step..." />
            </div>
          </div>
          <div className="flex gap-2" style={{ marginTop: 8 }}>
            <button className="btn btn-primary" onClick={handleAdd}>Create</button>
            <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        {tasks.length === 0 && <div className="empty">No tasks in this filter</div>}
        {tasks
          .sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title))
          .map((t) => (
            <div key={t.id} className="task-item">
              <div
                className={`task-check ${t.status}`}
                onClick={() => cycleStatus(t)}
                title="Click to cycle status"
              >
                {t.status === 'completed' && <IconCheck />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, textDecoration: t.status === 'completed' ? 'line-through' : 'none', opacity: t.status === 'completed' ? 0.7 : 1 }}>
                  {t.title}
                </div>
                {t.description && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.description}</div>
                )}
                {t.actionableTodo && (
                  <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4 }}>
                    → {t.actionableTodo}
                  </div>
                )}
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`badge badge-${t.status === 'completed' ? 'success' : t.status === 'in_progress' ? 'warning' : 'muted'}`}>
                  {t.status.replace('_', ' ')}
                </span>
                <span className="badge badge-muted">{t.category}</span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
