
export interface BaseItem {
  id: string;
  createdAt: number;
  updatedAt: number;
  isDeleted: boolean;
}

export interface Note extends BaseItem {
  title: string;
  content: string;
  category?: 'personal' | 'work';
}

export interface Task extends BaseItem {
  content: string;
  isCompleted: boolean;
  dueDate?: number;
  priority: 'low' | 'medium' | 'high';
}

export interface Bookmark {
  id: string;
  label: string;
  url: string;
  category: 'work' | 'personal';
  icon?: string; // Optional custom icon class or url
}

export interface WeatherLocation {
  id: string;
  lat: number;
  lon: number;
  label: string;
  isDefault?: boolean;
}

export interface WeatherData {
  current: {
    temp: number;
    code: number;
  };
  hourly: Array<{ time: string; temp: number; code: number }>;
  daily: Array<{ date: string; max: number; min: number; code: number }>;
}

export type WidgetType = 'tasks' | 'notes' | 'weather' | 'calendar' | 'nav' | 'timer' | 'clock' | 'meds';

export interface LayoutItem {
  id: string;
  type: WidgetType;
  w: number; // Col span (1-12)
  h: number; // Row span (min height unit)
  x?: number; // Grid Column Start (1-12)
  y?: number; // Grid Row Start
  data?: any; // Generic container for widget-specific settings (e.g., timezone)
}