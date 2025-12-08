# Todo List App

A simple, beautiful todo list application with Kanban board support. Built with vanilla HTML, CSS, and JavaScript.

## Features

### List View
- ✅ Create new tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Delete individual tasks
- ✅ Clear all completed tasks
- ✅ Task counter showing remaining items

### Kanban Board View
- ✅ Three columns: To Do → In Progress → Done
- ✅ Drag and drop tasks between columns
- ✅ Add tasks directly to any column
- ✅ Visual task counts per column
- ✅ Auto-sync completion status with column

### General
- ✅ Smooth animations and transitions
- ✅ Responsive design
- ✅ Keyboard shortcut: Press `/` to focus the input
- ✅ Toggle between List and Board views

## Usage

Simply open `index.html` in your browser. No build step or server required!

```bash
# On macOS
open index.html

# Or use a simple HTTP server
python3 -m http.server 8000
# Then visit http://localhost:8000
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus task input |

## Notes

- **Data is not persisted** - All tasks are stored in memory and will reset on page refresh
- This is a template/demo project for testing purposes

## Project Structure

```
todo-demo/
├── index.html      # Main HTML structure
├── styles.css      # All styling (list + kanban)
├── app.js          # Core task logic & view management
├── kanban.js       # Kanban-specific drag/drop logic
├── README.md       # This file
└── docs/
    └── kanban-spec.md  # Feature specification
```

## Tech Stack

- HTML5
- CSS3 (with CSS custom properties)
- Vanilla JavaScript (ES6+)
- HTML5 Drag and Drop API
- Google Fonts (Outfit & Playfair Display)
