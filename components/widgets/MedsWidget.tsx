import React, { useState, useEffect } from 'react';
import { Icons } from '../ui/Icons';
import { Modal } from '../ui/Modal';

export interface Medication {
  id: string;
  name: string;
  count: number;
  boxCount: number; // How many pills come in one box
  isDaily: boolean; // If true, decreases by 1 each day
  lastDailyUpdate: number; // Timestamp of last daily decrease
}

interface MedsWidgetProps {
  meds: Medication[];
  setMeds: (meds: Medication[]) => void;
}

export const MedsWidget: React.FC<MedsWidgetProps> = ({ meds, setMeds }) => {
  const [isSettingsMode, setIsSettingsMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Edit state for each med
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  
  // New med form state
  const [newName, setNewName] = useState('');
  const [newCount, setNewCount] = useState(0);
  const [newBoxCount, setNewBoxCount] = useState(30);
  const [newIsDaily, setNewIsDaily] = useState(true);

  // Apply daily decreases on load
  useEffect(() => {
    const now = Date.now();
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    
    let updated = false;
    const updatedMeds = meds.map(med => {
      if (!med.isDaily) return med;
      
      // Calculate days missed since last update
      const lastUpdate = new Date(med.lastDailyUpdate);
      const lastUpdateEndOfDay = new Date(lastUpdate);
      lastUpdateEndOfDay.setHours(23, 59, 59, 999);
      
      // Calculate how many 23:59 checkpoints have passed
      const msPerDay = 24 * 60 * 60 * 1000;
      const daysPassed = Math.floor((now - lastUpdateEndOfDay.getTime()) / msPerDay);
      
      if (daysPassed > 0) {
        updated = true;
        return {
          ...med,
          count: Math.max(0, med.count - daysPassed),
          lastDailyUpdate: now
        };
      }
      return med;
    });
    
    if (updated) {
      setMeds(updatedMeds);
    }
  }, []); // Only run on mount

  // Set up daily timer to decrease at 23:59
  useEffect(() => {
    const checkDailyDecrease = () => {
      const now = new Date();
      // Check if it's 23:59
      if (now.getHours() === 23 && now.getMinutes() === 59) {
        const updatedMeds = meds.map(med => {
          if (!med.isDaily) return med;
          return {
            ...med,
            count: Math.max(0, med.count - 1),
            lastDailyUpdate: Date.now()
          };
        });
        setMeds(updatedMeds);
      }
    };

    // Check every minute
    const interval = setInterval(checkDailyDecrease, 60000);
    return () => clearInterval(interval);
  }, [meds, setMeds]);

  const addBox = (id: string) => {
    setMeds(meds.map(m => m.id === id ? { ...m, count: m.count + m.boxCount } : m));
  };

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    const newMed: Medication = {
      id: crypto.randomUUID(),
      name: newName,
      count: newCount,
      boxCount: newBoxCount,
      isDaily: newIsDaily,
      lastDailyUpdate: Date.now()
    };
    
    setMeds([...meds, newMed]);
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setNewName('');
    setNewCount(0);
    setNewBoxCount(30);
    setNewIsDaily(true);
  };

  const deleteMed = (id: string) => {
    setMeds(meds.filter(m => m.id !== id));
  };

  const updateMed = (id: string, updates: Partial<Medication>) => {
    setMeds(meds.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const openEditModal = (med: Medication) => {
    setEditingMed(med);
    setNewName(med.name);
    setNewCount(med.count);
    setNewBoxCount(med.boxCount);
    setNewIsDaily(med.isDaily);
    setIsModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMed || !newName.trim()) return;
    
    updateMed(editingMed.id, {
      name: newName,
      count: newCount,
      boxCount: newBoxCount,
      isDaily: newIsDaily
    });
    
    setIsModalOpen(false);
    setEditingMed(null);
    resetForm();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMed(null);
    resetForm();
  };

  return (
    <div className="group flex flex-col h-full bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-slate-700 bg-slate-800/50">
        <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <Icons.Pill className="w-4 h-4" />
          </span>
          Medications
        </h2>
        <button
          onClick={() => setIsSettingsMode(!isSettingsMode)}
          className={`p-1.5 rounded-lg transition-all ${
            isSettingsMode 
              ? 'bg-indigo-500/20 text-indigo-400' 
              : 'text-slate-400 hover:bg-slate-700 hover:text-white opacity-0 group-hover:opacity-100'
          }`}
          title={isSettingsMode ? "Exit Settings" : "Settings"}
        >
          <Icons.Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2">
        {meds.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 text-sm">
            <Icons.Pill className="w-8 h-8 mb-2 opacity-50" />
            <p>No medications added.</p>
            {isSettingsMode && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-2 text-indigo-400 hover:text-indigo-300"
              >
                Add your first medication
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {meds.map(med => (
              <div
                key={med.id}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
              >
                {/* Name */}
                <span className="flex-1 text-sm text-slate-200 truncate" title={med.name}>
                  {med.name}
                </span>
                
                {/* Count */}
                <span className={`text-sm font-medium min-w-[3ch] text-right ${
                  med.count < 10 ? 'text-red-400' : 'text-slate-300'
                }`}>
                  {med.count}
                </span>
                
                {/* Warning Icon (only when count < 10) */}
                <div className="w-5 flex justify-center">
                  {med.count < 10 && (
                    <Icons.AlertTriangle className="w-4 h-4 text-amber-400" title="Low stock!" />
                  )}
                </div>

                {/* Add Box Button */}
                {!isSettingsMode && (
                  <button
                    onClick={() => addBox(med.id)}
                    className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded transition-colors"
                    title={`Add ${med.boxCount} (1 box)`}
                  >
                    +{med.boxCount}
                  </button>
                )}

                {/* Settings Mode: Edit/Delete */}
                {isSettingsMode && (
                  <div className="flex items-center gap-1">
                    {/* Daily indicator */}
                    {med.isDaily && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded uppercase font-bold">
                        Daily
                      </span>
                    )}
                    <button
                      onClick={() => openEditModal(med)}
                      className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-700 rounded transition-colors"
                      title="Edit"
                    >
                      <Icons.Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteMed(med.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded transition-colors"
                      title="Delete"
                    >
                      <Icons.Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Settings Mode: Add Button */}
      {isSettingsMode && meds.length > 0 && (
        <div className="p-2 border-t border-slate-700">
          <button
            onClick={() => {
              setEditingMed(null);
              resetForm();
              setIsModalOpen(true);
            }}
            className="w-full py-2 text-sm bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Icons.Plus className="w-4 h-4" />
            Add Medication
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingMed ? "Edit Medication" : "Add Medication"}
      >
        <form onSubmit={editingMed ? handleSaveEdit : handleAddMed} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Name</label>
            <input
              type="text"
              placeholder="e.g. Singulair"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Current Count</label>
              <input
                type="number"
                min="0"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500"
                value={newCount}
                onChange={(e) => setNewCount(Math.max(0, parseInt(e.target.value) || 0))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Pills per Box</label>
              <input
                type="number"
                min="1"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500"
                value={newBoxCount}
                onChange={(e) => setNewBoxCount(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-900/50 rounded-lg border border-slate-700">
            <input
              type="checkbox"
              checked={newIsDaily}
              onChange={(e) => setNewIsDaily(e.target.checked)}
              className="w-4 h-4 accent-indigo-500"
            />
            <div>
              <span className="text-sm text-slate-200">Daily medication</span>
              <p className="text-xs text-slate-500">Automatically decreases by 1 each day at 23:59</p>
            </div>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium"
          >
            {editingMed ? "Save Changes" : "Add Medication"}
          </button>
        </form>
      </Modal>
    </div>
  );
};
