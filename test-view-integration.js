/**
 * Integration Test for View Toggle Feature
 * Run this in the browser console after loading index.html
 */

console.log('=== View Toggle Integration Tests ===\n');

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, testName) {
    if (condition) {
        console.log(`✅ PASS: ${testName}`);
        testsPassed++;
    } else {
        console.error(`❌ FAIL: ${testName}`);
        testsFailed++;
    }
}

// Test 1: DOM Elements Exist
console.log('\n--- Testing DOM Elements ---');
assert(document.getElementById('listViewBtn') !== null, 'List view button exists');
assert(document.getElementById('boardViewBtn') !== null, 'Board view button exists');
assert(document.getElementById('taskListContainer') !== null, 'Task list container exists');
assert(document.getElementById('kanbanBoardContainer') !== null, 'Kanban board container exists');

// Test 2: Initial State
console.log('\n--- Testing Initial State ---');
const listBtn = document.getElementById('listViewBtn');
const boardBtn = document.getElementById('boardViewBtn');
const listContainer = document.getElementById('taskListContainer');
const boardContainer = document.getElementById('kanbanBoardContainer');

// Clear localStorage for clean test
localStorage.removeItem('todoViewMode');

// Test default view (should be list)
assert(currentView === 'list' || localStorage.getItem('todoViewMode') === 'list', 'Default view is list');

// Test 3: Switch to Board View
console.log('\n--- Testing Switch to Board View ---');
switchView('board');
assert(currentView === 'board', 'Current view is board after switch');
assert(localStorage.getItem('todoViewMode') === 'board', 'Board view saved to localStorage');
assert(boardBtn.classList.contains('active'), 'Board button has active class');
assert(!listBtn.classList.contains('active'), 'List button does not have active class');
assert(boardContainer.style.display !== 'none', 'Board container is visible');
assert(listContainer.style.display === 'none', 'List container is hidden');

// Test 4: Switch to List View
console.log('\n--- Testing Switch to List View ---');
switchView('list');
assert(currentView === 'list', 'Current view is list after switch');
assert(localStorage.getItem('todoViewMode') === 'list', 'List view saved to localStorage');
assert(listBtn.classList.contains('active'), 'List button has active class');
assert(!boardBtn.classList.contains('active'), 'Board button does not have active class');
assert(listContainer.style.display !== 'none', 'List container is visible');
assert(boardContainer.style.display === 'none', 'Board container is hidden');

// Test 5: localStorage Persistence
console.log('\n--- Testing localStorage Persistence ---');
localStorage.setItem('todoViewMode', 'board');
loadViewMode();
assert(currentView === 'board', 'View loaded from localStorage (board)');
assert(boardBtn.classList.contains('active'), 'Board button active after reload');

localStorage.setItem('todoViewMode', 'list');
loadViewMode();
assert(currentView === 'list', 'View loaded from localStorage (list)');
assert(listBtn.classList.contains('active'), 'List button active after reload');

// Test 6: Invalid View Handling
console.log('\n--- Testing Invalid View Handling ---');
const beforeView = currentView;
switchView('invalid');
assert(currentView === beforeView, 'Invalid view does not change currentView');

// Test 7: Click Events
console.log('\n--- Testing Click Events ---');
listBtn.click();
assert(currentView === 'list', 'Click on list button switches to list view');

boardBtn.click();
assert(currentView === 'board', 'Click on board button switches to board view');

// Summary
console.log('\n=== Test Summary ===');
console.log(`Total Tests: ${testsPassed + testsFailed}`);
console.log(`✅ Passed: ${testsPassed}`);
console.log(`❌ Failed: ${testsFailed}`);

if (testsFailed === 0) {
    console.log('\n🎉 All tests passed!');
} else {
    console.log('\n⚠️ Some tests failed. Please review the failures above.');
}

// Reset to default state
switchView('list');
console.log('\n✨ Tests complete. View reset to list mode.');
