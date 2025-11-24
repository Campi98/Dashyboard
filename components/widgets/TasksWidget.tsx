import React, { useState } from 'react';
import { Icons } from '../ui/Icons';
import { Task } from '../../types';
import { Modal } from '../ui/Modal';

interface TasksWidgetProps {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
}

export const TasksWidget: React.FC<TasksWidgetProps> = ({ tasks, setTasks }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskContent, setNewTaskContent] = useState('');
  const [filter, setFilter] = useState<'all' | 'active'>('active');
  const [view, setView] = useState<'active' | 'trash'>('active');

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const deletedTasks = tasks.filter(t => t.isDeleted);
  const activeTasks = tasks.filter(t => !t.isDeleted);
  
  const visibleTasks = view === 'active' 
    ? (filter === 'active' ? activeTasks.filter(t => !t.isCompleted) : activeTasks)
    : deletedTasks;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskContent.trim()) return;
    
    const newTask: Task = {
      id: crypto.randomUUID(),
      content: newTaskContent,
      isCompleted: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isDeleted: false,
      priority: 'medium'
    };
    
    setTasks([newTask, ...tasks]);
    setNewTaskContent('');
    setIsModalOpen(false);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const softDeleteTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, isDeleted: true } : t));
  };

  const restoreTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, isDeleted: false } : t));
  };

  const permanentDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const startEditing = (task: Task) => {
    if (view === 'trash') return;
    setEditingId(task.id);
    setEditContent(task.content);
  };

  const saveEdit = () => {
    if (editingId && editContent.trim()) {
      setTasks(tasks.map(t => t.id === editingId ? { ...t, content: editContent.trim(), updatedAt: Date.now() } : t));
    }
    setEditingId(null);
    setEditContent('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur-md">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <span className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg">
            <Icons.Check className="w-4 h-4" />
          </span>
          {view === 'trash' ? 'Trash Bin' : 'Tasks'}
        </h2>
        <div className="flex gap-2 items-center">
          <div className="relative">
             <button
                onClick={() => setView(view === 'active' ? 'trash' : 'active')}
                className={`p-1.5 rounded-lg transition-colors ${
                  view === 'trash' 
                    ? 'bg-red-500/20 text-red-400' 
                    : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
                title={view === 'active' ? "Open Trash" : "Back to Tasks"}
              >
                <Icons.Trash className="w-4 h-4" />
              </button>
              {deletedTasks.length > 0 && view === 'active' && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-slate-800 pointer-events-none">
                  {deletedTasks.length}
                </span>
              )}
          </div>

          {view === 'active' && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
            >
              <Icons.Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {visibleTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 text-sm">
            <p>{view === 'trash' ? 'Trash is empty.' : 'No tasks yet.'}</p>
          </div>
        ) : (
          visibleTasks.map(task => (
            <div 
              key={task.id} 
              className="group flex items-center gap-3 p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
            >
              {view === 'active' ? (
                <>
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={`flex-shrink-0 w-5 h-5 rounded border ${
                      task.isCompleted 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'border-slate-500 hover:border-indigo-400'
                    } flex items-center justify-center transition-colors`}
                  >
                    {task.isCompleted && <Icons.Check className="w-3.5 h-3.5" />}
                  </button>
                  
                  {editingId === task.id ? (
                    <input
                      autoFocus
                      type="text"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      onBlur={saveEdit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      className="flex-1 bg-slate-900 border border-indigo-500 rounded px-2 py-0.5 text-sm text-white focus:outline-none"
                    />
                  ) : (
                    <span 
                      onClick={() => startEditing(task)}
                      className={`flex-1 text-sm cursor-text ${
                        task.isCompleted ? 'text-slate-500 line-through' : 'text-slate-200 hover:text-indigo-300'
                      }`}
                      title="Click to edit"
                    >
                      {task.content}
                    </span>
                  )}

                  <button 
                    onClick={() => softDeleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
                  >
                    <Icons.Trash className="w-4 h-4" />
                  </button>
                </>
              ) : (
                /* Trash View Item */
                <>
                  <span className="flex-1 text-sm text-slate-400 line-through decoration-slate-600">
                    {task.content}
                  </span>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => restoreTask(task.id)}
                      className="text-slate-500 hover:text-emerald-400 transition-colors"
                      title="Restore"
                    >
                      <Icons.Undo className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => permanentDeleteTask(task.id)}
                      className="text-slate-500 hover:text-red-500 transition-colors"
                      title="Delete Forever"
                    >
                      <Icons.Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
      
      {view === 'active' && (
        <div className="p-2 border-t border-slate-700 text-xs flex justify-center gap-4 text-slate-500">
          <button 
            onClick={() => setFilter('active')}
            className={filter === 'active' ? 'text-indigo-400 font-medium' : 'hover:text-slate-300'}
          >
            Active
          </button>
          <button 
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'text-indigo-400 font-medium' : 'hover:text-slate-300'}
          >
            All ({activeTasks.length})
          </button>
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="New Task"
      >
        <form onSubmit={handleAddTask} className="space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="What needs to be done?"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            value={newTaskContent}
            onChange={(e) => setNewTaskContent(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium"
            >
              Add Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
