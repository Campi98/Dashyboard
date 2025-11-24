import React, { useState } from 'react';
import { Icons } from '../ui/Icons';
import { Bookmark } from '../../types';
import { Modal } from '../ui/Modal';

interface NavWidgetProps {
  bookmarks: Bookmark[];
  setBookmarks: (bookmarks: Bookmark[]) => void;
}

export const NavWidget: React.FC<NavWidgetProps> = ({ bookmarks, setBookmarks }) => {
  const [filter, setFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Bookmark State
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<'work' | 'personal'>('personal');

  const filteredBookmarks = bookmarks.filter(b => filter === 'all' || b.category === filter);

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel || !newUrl) return;
    
    let url = newUrl;
    if (!/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
    }

    const newBookmark: Bookmark = {
      id: crypto.randomUUID(),
      label: newLabel,
      url,
      category: newCategory
    };

    setBookmarks([...bookmarks, newBookmark]);
    setIsModalOpen(false);
    setNewLabel('');
    setNewUrl('');
  };

  const removeBookmark = (id: string, e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();
    setBookmarks(bookmarks.filter(b => b.id !== id));
  };

  return (
    <div className="flex flex-col h-full min-h-[140px] bg-slate-800 rounded-2xl border border-slate-700 shadow-sm p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-3 px-1 flex-shrink-0">
        <div className="flex gap-2 bg-slate-900/50 p-1 rounded-lg">
          {(['all', 'work', 'personal'] as const).map((t) => (
             <button
                key={t}
                onClick={() => setFilter(t)}
                className={`text-[10px] uppercase font-bold px-2 py-1 rounded transition-colors ${
                  filter === t ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
             >
               {t}
             </button>
          ))}
        </div>
        <button onClick={() => setIsModalOpen(true)} className="text-slate-400 hover:text-white">
          <Icons.Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(70px,1fr))] gap-2 sm:gap-3 overflow-y-auto p-1 min-h-0">
        {filteredBookmarks.map((b) => (
          <a
            key={b.id}
            href={b.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-indigo-500 hover:bg-slate-800 transition-all aspect-square"
          >
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button 
                onClick={(e) => removeBookmark(b.id, e)}
                className="text-slate-500 hover:text-red-400"
              >
                <Icons.X className="w-3 h-3" />
              </button>
            </div>
            
            <img 
              src={`https://www.google.com/s2/favicons?domain=${b.url}&sz=64`} 
              alt={b.label}
              className="w-6 h-6 sm:w-7 sm:h-7 mb-2 rounded opacity-80 group-hover:opacity-100 transition-opacity"
            />
            <span className="text-[9px] sm:text-[10px] text-slate-400 group-hover:text-slate-200 text-center truncate w-full px-1">
              {b.label}
            </span>
          </a>
        ))}
        
        {/* Add Button */}
        <button
        onClick={() => setIsModalOpen(true)}
        className="flex flex-col items-center justify-center p-2 rounded-xl border border-dashed border-slate-700 text-slate-600 hover:text-indigo-400 hover:border-indigo-500/50 transition-all aspect-square"
        >
        <Icons.Plus className="w-6 h-6 mb-1" />
        <span className="text-[10px]">Add</span>
        </button>
      </div>

       <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add Shortcut"
      >
        <form onSubmit={handleAddBookmark} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Name</label>
            <input
              type="text"
              placeholder="e.g. GitHub"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">URL</label>
            <input
              type="text"
              placeholder="github.com"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
            />
          </div>
           <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="b-category" 
                checked={newCategory === 'personal'} 
                onChange={() => setNewCategory('personal')}
                className="accent-indigo-500"
              />
              <span className="text-sm text-slate-300">Personal</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="b-category" 
                checked={newCategory === 'work'} 
                onChange={() => setNewCategory('work')}
                className="accent-indigo-500"
              />
              <span className="text-sm text-slate-300">Work</span>
            </label>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium mt-2"
          >
            Add Shortcut
          </button>
        </form>
      </Modal>
    </div>
  );
};
