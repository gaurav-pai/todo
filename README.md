# Todo List App

A simple, beautiful todo list application built with vanilla HTML, CSS, and JavaScript.

## Features

- ✅ Create new tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Delete individual tasks
- ✅ Clear all completed tasks
- ✅ Task counter showing remaining items
- ✅ **LocalStorage persistence** - Tasks persist across page refreshes
- ✅ Smooth animations and transitions
- ✅ Responsive design
- ✅ Keyboard shortcut: Press `/` to focus the input

## Usage

Simply open `index.html` in your browser. No build step or server required!

```bash
# On macOS
open index.html

# Or use a simple HTTP server
python3 -m http.server 8000
# Then visit http://localhost:8000
```

## Notes

- **Data persistence** - All tasks and UI preferences are automatically saved to browser's localStorage
- Tasks will be restored when you return to the application
- This is a template/demo project for testing purposes

## Data Persistence

The application uses browser localStorage to persist:
- **Tasks array**: All tasks with their id, text, and completion status
- **Current view**: The selected view mode (defaults to 'list', prepared for future Kanban board feature)

### Storage Details
- Storage key: `todoAppState`
- Data is automatically saved after every state change (add, delete, toggle, clear)
- On first visit, the app initializes with sample tasks
- Corrupted data is handled gracefully with error logging

## Tech Stack

- HTML5
- CSS3 (with CSS custom properties)
- Vanilla JavaScript (ES6+)
- Google Fonts (Outfit & Playfair Display)

