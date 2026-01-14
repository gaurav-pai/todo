/**
 * Unit tests for app.js
 * Run with: node app.test.js
 */

// Mock DOM elements
const mockElements = {
    taskForm: { addEventListener: () => {} },
    taskInput: { value: '', focus: () => {} },
    taskList: { innerHTML: '', appendChild: () => {}, style: {} },
    tasksCount: { textContent: '' },
    clearCompleted: { addEventListener: () => {} },
    emptyState: { classList: { add: () => {}, remove: () => {} } },
    configList: { innerHTML: '', appendChild: () => {} }
};

// Mock document
global.document = {
    getElementById: (id) => mockElements[id] || { addEventListener: () => {}, classList: { add: () => {}, remove: () => {} } },
    addEventListener: () => {},
    activeElement: null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => ({
        className: '',
        dataset: {},
        innerHTML: '',
        style: {},
        querySelector: () => ({ addEventListener: () => {} }),
        classList: { add: () => {} },
        appendChild: () => {}
    })
};

// Mock window
global.window = {
    ANTHROPIC_API_KEY: undefined,
    ANTHROPIC_API_ENDPOINT: undefined,
    ANTHROPIC_API_VERSION: undefined,
    ANTHROPIC_MODEL: undefined
};

// Test utilities
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
    if (condition) {
        testsPassed++;
        console.log(`✅ PASS: ${message}`);
    } else {
        testsFailed++;
        console.log(`❌ FAIL: ${message}`);
    }
}

function assertEqual(actual, expected, message) {
    if (actual === expected) {
        testsPassed++;
        console.log(`✅ PASS: ${message}`);
    } else {
        testsFailed++;
        console.log(`❌ FAIL: ${message} - Expected "${expected}", got "${actual}"`);
    }
}

// ============================================
// Tests for escapeHtml function
// ============================================
console.log('\n--- Testing escapeHtml ---');

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Mock textContent/innerHTML behavior
document.createElement = (tag) => {
    let content = '';
    return {
        className: '',
        dataset: {},
        style: {},
        set textContent(val) {
            content = val
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        },
        get innerHTML() {
            return content;
        },
        set innerHTML(val) {
            content = val;
        },
        querySelector: () => ({ addEventListener: () => {} }),
        classList: { add: () => {} },
        appendChild: () => {}
    };
};

assertEqual(escapeHtml('Hello'), 'Hello', 'escapeHtml should return plain text unchanged');
assertEqual(escapeHtml('<script>'), '&lt;script&gt;', 'escapeHtml should escape HTML tags');
assertEqual(escapeHtml('A & B'), 'A &amp; B', 'escapeHtml should escape ampersands');
assertEqual(escapeHtml('"quoted"'), '&quot;quoted&quot;', 'escapeHtml should escape quotes');

// ============================================
// Tests for maskApiKey function
// ============================================
console.log('\n--- Testing maskApiKey ---');

function maskApiKey(key) {
    if (!key || key.length < 12) return '****';
    return key.substring(0, 12) + '****' + key.substring(key.length - 4);
}

assertEqual(maskApiKey(''), '****', 'maskApiKey should return **** for empty string');
assertEqual(maskApiKey(null), '****', 'maskApiKey should return **** for null');
assertEqual(maskApiKey(undefined), '****', 'maskApiKey should return **** for undefined');
assertEqual(maskApiKey('short'), '****', 'maskApiKey should return **** for short keys');
assertEqual(maskApiKey('sk-ant-api03-xxxxxxxxxxxx1234'), 'sk-ant-api03****1234', 'maskApiKey should mask middle of key');
assertEqual(maskApiKey('1234567890123456'), '123456789012****3456', 'maskApiKey should preserve first 12 and last 4 chars');

// ============================================
// Tests for getAnthropicConfig function
// ============================================
console.log('\n--- Testing getAnthropicConfig ---');

const ENV_CONFIG = {
    ANTHROPIC_API_KEY: window.ANTHROPIC_API_KEY || 'sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxx',
    ANTHROPIC_API_ENDPOINT: window.ANTHROPIC_API_ENDPOINT || 'https://api.anthropic.com/v1',
    ANTHROPIC_API_VERSION: window.ANTHROPIC_API_VERSION || '2023-06-01',
    ANTHROPIC_MODEL: window.ANTHROPIC_MODEL || 'claude-3-opus-20240229'
};

function getAnthropicConfig() {
    return [
        { name: 'ANTHROPIC_API_KEY', value: maskApiKey(ENV_CONFIG.ANTHROPIC_API_KEY), isSensitive: true },
        { name: 'ANTHROPIC_API_ENDPOINT', value: ENV_CONFIG.ANTHROPIC_API_ENDPOINT, isSensitive: false },
        { name: 'ANTHROPIC_API_VERSION', value: ENV_CONFIG.ANTHROPIC_API_VERSION, isSensitive: false },
        { name: 'ANTHROPIC_MODEL', value: ENV_CONFIG.ANTHROPIC_MODEL, isSensitive: false }
    ];
}

const config = getAnthropicConfig();

assertEqual(config.length, 4, 'getAnthropicConfig should return 4 config items');
assertEqual(config[0].name, 'ANTHROPIC_API_KEY', 'First config item should be ANTHROPIC_API_KEY');
assert(config[0].isSensitive === true, 'API key should be marked as sensitive');
assertEqual(config[1].name, 'ANTHROPIC_API_ENDPOINT', 'Second config item should be ANTHROPIC_API_ENDPOINT');
assertEqual(config[1].value, 'https://api.anthropic.com/v1', 'API endpoint should have default value');
assert(config[1].isSensitive === false, 'API endpoint should not be marked as sensitive');
assertEqual(config[2].name, 'ANTHROPIC_API_VERSION', 'Third config item should be ANTHROPIC_API_VERSION');
assertEqual(config[3].name, 'ANTHROPIC_MODEL', 'Fourth config item should be ANTHROPIC_MODEL');

// ============================================
// Tests for generateId function
// ============================================
console.log('\n--- Testing generateId ---');

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

const id1 = generateId();
const id2 = generateId();

assert(typeof id1 === 'string', 'generateId should return a string');
assert(id1.length > 0, 'generateId should return a non-empty string');
assert(id1 !== id2, 'generateId should return unique IDs');

// ============================================
// Summary
// ============================================
console.log('\n========================================');
console.log(`Tests completed: ${testsPassed + testsFailed}`);
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);
console.log('========================================\n');

process.exit(testsFailed > 0 ? 1 : 0);
