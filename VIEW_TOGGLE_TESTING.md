# View Toggle Feature - Testing Guide

## Automated Testing

### Browser Console Test
1. Open `index.html` in a web browser
2. Open the browser's Developer Console (F12)
3. Copy and paste the contents of `test-view-integration.js` into the console
4. Press Enter to run the tests
5. Review the test results

Expected output: All tests should pass with "🎉 All tests passed!"

## Manual Testing Checklist

### Visual Inspection
- [ ] Two view toggle buttons appear below the subtitle in the header
- [ ] Buttons display "☰ List" and "▦ Board" with icons
- [ ] The List button has an active (highlighted) state on initial load
- [ ] Both buttons have consistent styling matching the app theme

### Functionality Testing

#### Test 1: Default State
1. Open `index.html` in a fresh browser session (or clear localStorage)
2. **Expected**: List view should be active by default
3. **Expected**: List button should be highlighted (accent color background)
4. **Expected**: Task list should be visible
5. **Expected**: Board container should be hidden

#### Test 2: Switch to Board View
1. Click the "Board View" button
2. **Expected**: Board button becomes highlighted
3. **Expected**: List button loses highlight
4. **Expected**: Task list container disappears
5. **Expected**: Board placeholder appears with "Board view coming soon..." message

#### Test 3: Switch Back to List View
1. Click the "List View" button
2. **Expected**: List button becomes highlighted
3. **Expected**: Board button loses highlight
4. **Expected**: Board placeholder disappears
5. **Expected**: Task list container reappears

#### Test 4: localStorage Persistence - Board View
1. Click "Board View" button
2. Refresh the page (F5 or Ctrl+R)
3. **Expected**: Board view should still be active after refresh
4. **Expected**: Board button should be highlighted

#### Test 5: localStorage Persistence - List View
1. Click "List View" button
2. Refresh the page (F5 or Ctrl+R)
3. **Expected**: List view should still be active after refresh
4. **Expected**: List button should be highlighted

#### Test 6: Multiple Switches
1. Click between List and Board views multiple times rapidly
2. **Expected**: View switches smoothly each time
3. **Expected**: Only one button is highlighted at a time
4. **Expected**: No UI glitches or errors

#### Test 7: Functionality in Board View
1. Switch to Board view
2. Try adding a new task using the input field
3. **Expected**: Task should still be added successfully
4. Switch back to List view
5. **Expected**: New task appears in the list

### Browser Storage Testing

#### Check localStorage
1. Open `index.html`
2. Open Developer Tools (F12)
3. Go to "Application" tab → "Local Storage"
4. Look for key `todoViewMode`
5. Switch views and observe the value change between 'list' and 'board'

#### Clear localStorage Test
1. In Developer Tools → Application → Local Storage, right-click and "Clear"
2. Refresh the page
3. **Expected**: Default to List view

## Acceptance Criteria Verification

- ✅ Two buttons "List View" and "Board View" added to header
- ✅ Clicking a view button toggles the active view
- ✅ Active button has distinct visual style (accent color background)
- ✅ Current view state managed in JavaScript (currentView variable)
- ✅ View changes saved to localStorage under key 'todoViewMode'
- ✅ On load, view mode retrieved from localStorage
- ✅ Defaults to "List View" if no stored preference
- ✅ Visibility of list and board containers toggles correctly
- ✅ Board container is an empty placeholder (for this ticket)

## Known Behavior

- The board container shows "Board view coming soon..." placeholder
- Drag and drop functionality will be implemented in future tickets
- Both views share the same task input form at the top
- Task data is synchronized between views

## Troubleshooting

### Issue: View doesn't persist after refresh
**Solution**: Check if localStorage is enabled in your browser. Some privacy modes disable it.

### Issue: Buttons don't switch views
**Solution**: Check browser console for JavaScript errors. Ensure all DOM elements have correct IDs.

### Issue: Styling looks wrong
**Solution**: Clear browser cache and hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

## Test Results

Date: ___________
Tester: ___________
Browser: ___________
Result: ⬜ Pass / ⬜ Fail

Notes:
_________________________________
_________________________________
_________________________________
