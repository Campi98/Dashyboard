
import React from 'react';
import { Icons } from './Icons';
import { LayoutItem } from '../../types';

interface WidgetWrapperProps {
  item: LayoutItem;
  isEditMode: boolean;
  isGlobalDragging: boolean;
  onUpdate: (id: string, updates: Partial<LayoutItem>) => void;
  onRemove: (id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
  children: React.ReactNode;
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = ({
  item,
  isEditMode,
  isGlobalDragging,
  onUpdate,
  onRemove,
  onDragStart,
  onDragEnd,
  children
}) => {
  
  const adjustWidth = (delta: number) => {
    const newW = Math.max(1, Math.min(12, item.w + delta));
    onUpdate(item.id, { w: newW });
  };

  const adjustHeight = (delta: number) => {
    const newH = Math.max(1, Math.min(6, item.h + delta));
    onUpdate(item.id, { h: newH });
  };
  
  const setPresetSize = (w: number, h: number) => {
      onUpdate(item.id, { w, h });
  };

  return (
    <div
      draggable={isEditMode}
      onDragStart={(e) => onDragStart(e, item.id)}
      onDragEnd={onDragEnd}
      className={`
        relative group transition-all duration-200 ease-out z-10
        
        lg:col-start-[var(--x)] lg:row-start-[var(--y)]
        
        ${isEditMode ? 'cursor-grab active:cursor-grabbing' : ''}
        ${isGlobalDragging ? 'pointer-events-none' : ''}
      `}
      style={
        {
          '--x': item.x,
          '--y': item.y,
          gridColumnEnd: `span ${item.w}`,
          gridRowEnd: `span ${item.h}`
        } as React.CSSProperties
      }
    >
      <div className="h-full w-full overflow-hidden relative rounded-2xl">
        {children}
        
        {/* Edit Overlay */}
        {isEditMode && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] z-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center border-2 border-indigo-500 rounded-2xl">
             {/* Delete Button */}
             <button 
                onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
                className="absolute top-2 right-2 p-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors z-50"
                title="Remove Widget"
              >
                <Icons.Trash className="w-4 h-4" />
              </button>

            <div 
              className="bg-slate-800 p-3 rounded-xl shadow-2xl border border-slate-600 flex flex-col gap-3 w-56 pointer-events-auto cursor-default"
              onMouseDown={e => e.stopPropagation()} 
            >
              
              {/* Presets */}
              <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setPresetSize(3, 2)} className="px-2 py-1 text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-200 rounded border border-slate-600">Small (3x2)</button>
                  <button onClick={() => setPresetSize(3, 4)} className="px-2 py-1 text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-200 rounded border border-slate-600">Tall (3x4)</button>
                  <button onClick={() => setPresetSize(6, 2)} className="px-2 py-1 text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-200 rounded border border-slate-600">Wide (6x2)</button>
                  <button onClick={() => setPresetSize(6, 4)} className="px-2 py-1 text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-200 rounded border border-slate-600">Big (6x4)</button>
              </div>

              {/* Fine Controls */}
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>WIDTH</span>
                <div className="flex bg-slate-900 rounded p-0.5">
                  <button onClick={() => adjustWidth(-1)} className="p-1 hover:text-white"><Icons.Minus className="w-3 h-3"/></button>
                  <span className="w-4 text-center text-indigo-400">{item.w}</span>
                  <button onClick={() => adjustWidth(1)} className="p-1 hover:text-white"><Icons.Plus className="w-3 h-3"/></button>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>HEIGHT</span>
                <div className="flex bg-slate-900 rounded p-0.5">
                  <button onClick={() => adjustHeight(-1)} className="p-1 hover:text-white"><Icons.Minus className="w-3 h-3"/></button>
                  <span className="w-4 text-center text-indigo-400">{item.h}</span>
                  <button onClick={() => adjustHeight(1)} className="p-1 hover:text-white"><Icons.Plus className="w-3 h-3"/></button>
                </div>
              </div>

              <div className="text-[9px] text-center text-slate-500 uppercase tracking-widest mt-1">
                Drag to Move
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
