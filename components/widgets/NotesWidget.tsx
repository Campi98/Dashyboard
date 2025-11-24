import React, { useState } from 'react';
import { Icons } from '../ui/Icons';
import { Note } from '../../types';
import { Modal } from '../ui/Modal';

interface NotesWidgetProps {
  notes: Note[];
  setNotes: (notes: Note[]) => void;
}

export const NotesWidget: React.FC<NotesWidgetProps> = ({ notes, setNotes }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [filter, setFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [view, setView] = useState<'active' | 'trash'>('active');
  
  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'work' | 'personal'>('personal');

  const deletedCount = notes.filter(n => n.isDeleted).length;

  const visibleNotes = view === 'active'
    ? notes.filter(n => !n.isDeleted && (filter === 'all' || n.category === filter))
    : notes.filter(n => n.isDeleted);

  const openNewNote = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setCategory('personal');
    setIsModalOpen(true);
  };

  const openEditNote = (note: Note) => {
    // Prevent editing if in trash view
    if (view === 'trash') return;
    
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || 'personal');
    setIsModalOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingNote) {
      setNotes(notes.map(n => n.id === editingNote.id ? { ...n, title, content, category, updatedAt: Date.now() } : n));
    } else {
      const newNote: Note = {
        id: crypto.randomUUID(),
        title,
        content,
        category,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isDeleted: false
      };
      setNotes([newNote, ...notes]);
    }
    setIsModalOpen(false);
  };

  const softDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.map(n => n.id === id ? { ...n, isDeleted: true } : n));
  };

  const restoreNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.map(n => n.id === id ? { ...n, isDeleted: false } : n));
  };

  const permanentDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.filter(n => n.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur-md">
         <h2 className="text-lg font-semibold flex items-center gap-2">
          <span className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg">
            <Icons.Briefcase className="w-4 h-4" /> 
          </span>
          {view === 'trash' ? 'Trash Bin' : 'Notes'}
        </h2>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setView(view === 'active' ? 'trash' : 'active')}
              className={`p-1.5 rounded-lg transition-colors ${
                view === 'trash' 
                  ? 'bg-red-500/20 text-red-400' 
                  : 'text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
              title={view === 'active' ? "Open Trash" : "Back to Notes"}
            >
              <Icons.Trash className="w-4 h-4" />
            </button>
            {deletedCount > 0 && view === 'active' && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-slate-800 pointer-events-none">
                {deletedCount}
              </span>
            )}
          </div>
          
          {view === 'active' && (
            <button 
              onClick={openNewNote}
              className="p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
            >
              <Icons.Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 grid grid-cols-1 gap-2 content-start">
        {visibleNotes.length === 0 ? (
          <div className="text-center text-slate-500 text-sm mt-10">
            {view === 'trash' ? 'Trash is empty.' : 'No notes found.'}
          </div>
        ) : (
          visibleNotes.map(note => (
            <div 
              key={note.id}
              onClick={() => openEditNote(note)}
              className={`group relative bg-slate-900/50 p-3 rounded-xl border border-slate-700/50 transition-all ${
                view === 'active' ? 'cursor-pointer hover:border-indigo-500/50 hover:bg-slate-800' : 'opacity-80'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-medium text-slate-200 truncate pr-2">{note.title}</h3>
                <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${
                  note.category === 'work' ? 'bg-blue-900/50 text-blue-400' : 'bg-purple-900/50 text-purple-400'
                }`}>
                  {note.category?.[0] || 'P'}
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{note.content}</p>
              
              <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] text-slate-600">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
                
                {view === 'active' ? (
                  <button 
                    onClick={(e) => softDeleteNote(note.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all"
                  >
                    <Icons.Trash className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => restoreNote(note.id, e)}
                      className="text-slate-500 hover:text-emerald-400 transition-colors"
                      title="Restore"
                    >
                      <Icons.Undo className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={(e) => permanentDeleteNote(note.id, e)}
                      className="text-slate-500 hover:text-red-500 transition-colors"
                      title="Delete Forever"
                    >
                      <Icons.Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {view === 'active' && (
        <div className="p-2 border-t border-slate-700 text-xs flex justify-center gap-4 text-slate-500 bg-slate-800/80">
          <button 
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'text-indigo-400 font-medium' : 'hover:text-slate-300'}
          >
            All
          </button>
          <button 
            onClick={() => setFilter('work')}
            className={filter === 'work' ? 'text-indigo-400 font-medium' : 'hover:text-slate-300'}
          >
            Work
          </button>
           <button 
            onClick={() => setFilter('personal')}
            className={filter === 'personal' ? 'text-indigo-400 font-medium' : 'hover:text-slate-300'}
          >
            Personal
          </button>
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingNote ? 'Edit Note' : 'New Note'}
      >
        <form onSubmit={handleSaveNote} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white font-medium focus:outline-none focus:border-indigo-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Write your thoughts..."
            rows={6}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-300 focus:outline-none focus:border-indigo-500 resize-none"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="category" 
                checked={category === 'personal'} 
                onChange={() => setCategory('personal')}
                className="accent-indigo-500"
              />
              <span className="text-sm text-slate-300">Personal</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="category" 
                checked={category === 'work'} 
                onChange={() => setCategory('work')}
                className="accent-indigo-500"
              />
              <span className="text-sm text-slate-300">Work</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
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
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};