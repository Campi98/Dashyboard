
import { Note } from '../types';

export const initialNotes: Note[] = [
  { "id": "1", "title": "Project Idea", "content": "Build a productivity dashboard with React.", "category": "work", "createdAt": Date.now(), "updatedAt": Date.now(), "isDeleted": false },
  { "id": "2", "title": "Much love!", "content": "Thank you for downloading this app. Even though it was made with Gemini, it was made with a lot of care. Any questions, you can contact me over my GitHub. Any changes you want to make, feel free to fork this repo!", "category": "personal", "createdAt": Date.now(), "updatedAt": Date.now(), "isDeleted": false },
  { "id": "3", "title": "Data didn't load?", "content": "Please check if you're running your backend as well, or if the data source is set", "category": "work", "createdAt": Date.now(), "updatedAt": Date.now(), "isDeleted": false }
];