#!/usr/bin/env node

/**
 * Verification script for View Toggle implementation
 * Checks that all required code changes are present
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying View Toggle Implementation...\n');

let passed = 0;
let failed = 0;

function check(condition, description) {
    if (condition) {
        console.log(`✅ ${description}`);
        passed++;
    } else {
        console.error(`❌ ${description}`);
        failed++;
    }
}

// Read files
const htmlContent = fs.readFileSync('./index.html', 'utf8');
const jsContent = fs.readFileSync('./app.js', 'utf8');
const cssContent = fs.readFileSync('./styles.css', 'utf8');

console.log('--- HTML Changes ---');
check(htmlContent.includes('id="listViewBtn"'), 'List view button added with correct ID');
check(htmlContent.includes('id="boardViewBtn"'), 'Board view button added with correct ID');
check(htmlContent.includes('☰') && htmlContent.includes('List'), 'List view button has icon and text');
check(htmlContent.includes('▦') && htmlContent.includes('Board'), 'Board view button has icon and text');
check(htmlContent.includes('id="taskListContainer"'), 'Task list container has ID');
check(htmlContent.includes('id="kanbanBoardContainer"'), 'Kanban board container added with ID');
check(htmlContent.includes('view-toggle'), 'View toggle container added');
check(htmlContent.includes('class="view-btn active"'), 'Active class on default button');

console.log('\n--- JavaScript Changes ---');
check(jsContent.includes('let currentView'), 'currentView variable declared');
check(jsContent.includes('const listViewBtn'), 'listViewBtn DOM reference added');
check(jsContent.includes('const boardViewBtn'), 'boardViewBtn DOM reference added');
check(jsContent.includes('const taskListContainer'), 'taskListContainer DOM reference added');
check(jsContent.includes('const kanbanBoardContainer'), 'kanbanBoardContainer DOM reference added');
check(jsContent.includes('function switchView'), 'switchView function implemented');
check(jsContent.includes('function loadViewMode'), 'loadViewMode function implemented');
check(jsContent.includes('localStorage.setItem'), 'localStorage save implemented');
check(jsContent.includes('localStorage.getItem'), 'localStorage load implemented');
check(jsContent.includes('listViewBtn.addEventListener'), 'List button click handler added');
check(jsContent.includes('boardViewBtn.addEventListener'), 'Board button click handler added');
check(jsContent.includes('loadViewMode()'), 'loadViewMode called on initialization');

console.log('\n--- CSS Changes ---');
check(cssContent.includes('.view-toggle'), 'View toggle container styles added');
check(cssContent.includes('.view-btn'), 'View button base styles added');
check(cssContent.includes('.view-btn.active'), 'Active button styles added');
check(cssContent.includes('.view-btn:hover'), 'Button hover styles added');
check(cssContent.includes('.view-icon'), 'View icon styles added');
check(cssContent.includes('.kanban-board'), 'Kanban board styles added');
check(cssContent.includes('.board-placeholder'), 'Board placeholder styles added');

console.log('\n--- Logic Verification ---');
// Check for proper view switching logic
check(jsContent.includes('classList.add(\'active\')') && jsContent.includes('classList.remove(\'active\')'),
    'Active class toggling implemented');
check(jsContent.includes('style.display = \'block\'') && jsContent.includes('style.display = \'none\''),
    'Container visibility toggling implemented');
check(jsContent.includes('todoViewMode'), 'Correct localStorage key used');
check(jsContent.match(/switchView\('list'\)/g)?.length >= 2, 'List view switching implemented in multiple places');
check(jsContent.match(/switchView\('board'\)/g)?.length >= 2, 'Board view switching implemented in multiple places');

console.log('\n=================================');
console.log(`Total Checks: ${passed + failed}`);
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);

if (failed === 0) {
    console.log('\n🎉 All implementation checks passed!');
    process.exit(0);
} else {
    console.log('\n⚠️  Some checks failed. Please review the implementation.');
    process.exit(1);
}
