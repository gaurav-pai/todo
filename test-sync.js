// Test script to verify status and completed synchronization
// Run this in the browser console after the app loads

console.log("=== Testing Task Status Synchronization ===\n");

// Helper function to verify task state
function verifyTask(task, expectedCompleted, expectedStatus, testName) {
    const pass = task.completed === expectedCompleted && task.status === expectedStatus;
    console.log(
        `${pass ? '✅' : '❌'} ${testName}:`,
        `completed=${task.completed} (expected ${expectedCompleted}),`,
        `status="${task.status}" (expected "${expectedStatus}")`
    );
    return pass;
}

// Test 1: Check initial sample tasks
console.log("Test 1: Verifying initial sample tasks");
let allPassed = true;
if (tasks.length >= 3) {
    allPassed &= verifyTask(tasks[0], true, 'done', 'Sample task 1 (completed)');
    allPassed &= verifyTask(tasks[1], false, 'todo', 'Sample task 2 (incomplete)');
    allPassed &= verifyTask(tasks[2], false, 'todo', 'Sample task 3 (incomplete)');
} else {
    console.log("❌ Not enough initial tasks");
    allPassed = false;
}

// Test 2: Add a new task
console.log("\nTest 2: Adding a new task");
const initialLength = tasks.length;
addTask("Test task - should be todo");
if (tasks.length === initialLength + 1) {
    const newTask = tasks[0]; // Added to beginning
    allPassed &= verifyTask(newTask, false, 'todo', 'Newly added task');
} else {
    console.log("❌ Task not added correctly");
    allPassed = false;
}

// Test 3: Toggle task to completed
console.log("\nTest 3: Toggling task to completed");
const testTask = tasks[0];
const testTaskId = testTask.id;
toggleTask(testTaskId);
const toggledTask = tasks.find(t => t.id === testTaskId);
allPassed &= verifyTask(toggledTask, true, 'done', 'Task after toggle to completed');

// Test 4: Toggle task back to incomplete
console.log("\nTest 4: Toggling task back to incomplete");
toggleTask(testTaskId);
const untoggledTask = tasks.find(t => t.id === testTaskId);
allPassed &= verifyTask(untoggledTask, false, 'todo', 'Task after toggle to incomplete');

// Test 5: Manually set status to 'done'
console.log("\nTest 5: Manually setting status to 'done'");
const manualTask = tasks.find(t => !t.completed);
if (manualTask) {
    syncTaskState(manualTask, 'status', 'done');
    allPassed &= verifyTask(manualTask, true, 'done', 'Task after manual status=done');
} else {
    console.log("⚠️ No incomplete task available for testing");
}

// Test 6: Manually set status to 'inProgress'
console.log("\nTest 6: Manually setting status to 'inProgress'");
const progressTask = tasks.find(t => t.completed);
if (progressTask) {
    syncTaskState(progressTask, 'status', 'inProgress');
    allPassed &= verifyTask(progressTask, false, 'inProgress', 'Task after manual status=inProgress');
} else {
    console.log("⚠️ No completed task available for testing");
}

// Test 7: Manually set completed to true
console.log("\nTest 7: Manually setting completed to true");
const completeTask = tasks.find(t => !t.completed);
if (completeTask) {
    syncTaskState(completeTask, 'completed', true);
    allPassed &= verifyTask(completeTask, true, 'done', 'Task after manual completed=true');
} else {
    console.log("⚠️ No incomplete task available for testing");
}

// Test 8: Manually set completed to false
console.log("\nTest 8: Manually setting completed to false");
const uncompleteTask = tasks.find(t => t.completed);
if (uncompleteTask) {
    syncTaskState(uncompleteTask, 'completed', false);
    allPassed &= verifyTask(uncompleteTask, false, 'todo', 'Task after manual completed=false');
} else {
    console.log("⚠️ No completed task available for testing");
}

// Test 9: Test clearCompletedTasks still works
console.log("\nTest 9: Testing clearCompletedTasks function");
const completedCountBefore = tasks.filter(t => t.completed).length;
console.log(`Tasks before clear: ${tasks.length}, Completed: ${completedCountBefore}`);
clearCompletedTasks();
setTimeout(() => {
    const completedCountAfter = tasks.filter(t => t.completed).length;
    console.log(`Tasks after clear: ${tasks.length}, Completed: ${completedCountAfter}`);
    const passed = completedCountAfter === 0;
    console.log(passed ? '✅ clearCompletedTasks works correctly' : '❌ clearCompletedTasks failed');
}, 350); // Wait for animation

// Test 10: Backward compatibility (task without status)
console.log("\nTest 10: Testing backward compatibility");
const oldTask = { id: generateId(), text: 'Old task without status', completed: false };
tasks.unshift(oldTask);
console.log('Created old task without status field:', oldTask);
toggleTask(oldTask.id);
const upgradedTask = tasks.find(t => t.id === oldTask.id);
allPassed &= verifyTask(upgradedTask, true, 'done', 'Old task after toggle (should auto-upgrade)');

// Summary
console.log("\n=== Test Summary ===");
console.log(allPassed ? "✅ All core tests passed!" : "❌ Some tests failed");
console.log("\nCurrent tasks state:");
console.log(tasks);
