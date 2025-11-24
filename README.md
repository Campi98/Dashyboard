# Dashyboard

This is a small dashboard app I always wanted to have for myself. The idea really clicked when Gemini 3 launched and I wanted an excuse to try it out by building something useful for my day‑to‑day.

The app is a personal home screen where you can see:

- Tasks and notes
- Bookmarks / shortcuts
- Weather
- Clock, timer, and calendar widgets

Everything is laid out on a grid, and you can move or resize widgets, add or remove them, and choose where your data lives (local files, server JSON, or browser storage).

> Note: choosing a folder as the data source (using the File System Access API) currently only works in Chromium‑based desktop browsers like Chrome, Edge, and Opera.

### <strong>This app is especially useful if you connect a Google Drive folder as the app’s data source, so your information stays available and in sync across devices.</strong>

![Dashyboard screenshot](./dashyboard.png)

### How to run it

Prerequisite: Node.js installed.

1. Install dependencies:
   `npm install`
2. Start the frontend dev server:
   `npm run dev`
3. (Optional) Start the backend JSON API in another terminal:
   `npm run server`

### Future updates

- Better mobile layout and touch-friendly widget dragging
- Better notes (similar to Notion/Obsidian)
- More widgets (habit tracker, RSS feed, finance/expenses)
