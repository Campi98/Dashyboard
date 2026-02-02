
export const initialData = {
  dashy_bookmarks: [
    { id: "1", label: "GitHub", url: "https://github.com", category: "work" },
    { id: "2", label: "Gmail", url: "https://mail.google.com", category: "personal" },
    { id: "3", label: "ChatGPT", url: "https://chat.openai.com", category: "work" },
    { id: "4", label: "YouTube", url: "https://youtube.com", category: "personal" }
  ],
  dashy_tasks: [
    { id: "1", content: "Test the configure layout option", isCompleted: false, priority: "high", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false },
    { id: "2", content: "Download this amazing app", isCompleted: true, priority: "low", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false },
    { id: "3", content: "Set a different time zone in the clock widget", isCompleted: false, priority: "high", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false },
    { id: "4", content: "Remove a widget in the layout options", isCompleted: false, priority: "high", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false },
    { id: "5", content: "Resize a widget", isCompleted: false, priority: "high", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false }
  ],
  dashy_notes: [
    { id: "1", title: "Project Idea", content: "Build a productivity dashboard with React.", category: "work", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false },
    { id: "2", title: "Much love!", content: "Thank you for downloading this app. Even though it was made with Gemini, it was made with a lot of care. Any questions, you can contact me over my GitHub. Any changes you want to make, feel free to fork this repo!", category: "personal", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false },
    { id: "3", title: "Data didn't load?", content: "Please check if you're running your backend as well, or if the data source is set", category: "work", createdAt: Date.now(), updatedAt: Date.now(), isDeleted: false }
  ],
  dashy_layout: [
    {
      id: "tasks-1",
      type: "tasks",
      w: 3,
      h: 5,
      x: 1,
      y: 1
    },
    {
      id: "weather-1",
      type: "weather",
      w: 4,
      h: 2,
      x: 5,
      y: 6
    },
    {
      id: "calendar-1",
      type: "calendar",
      w: 2,
      h: 3,
      x: 7,
      y: 1
    },
    {
      id: "nav-1",
      type: "nav",
      w: 4,
      h: 2,
      x: 9,
      y: 1
    },
    {
      id: "notes-1",
      type: "notes",
      w: 3,
      h: 5,
      x: 4,
      y: 1
    },
    {
      id: "clock-6638",
      type: "clock",
      w: 2,
      h: 2,
      x: 7,
      y: 4
    },
    {
      id: "timer-e2f6",
      type: "timer",
      w: 2,
      h: 3,
      x: 9,
      y: 3
    }
  ],
  dashy_weather: [
    { id: "def-1", label: "San Francisco", lat: 37.7749, lon: -122.4194, isDefault: true },
    { id: "def-2", label: "New York", lat: 40.7128, lon: -74.0060 },
    { id: "def-3", label: "London", lat: 51.5074, lon: -0.1278 }
  ],
  dashy_meds: []
};