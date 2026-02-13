module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true
  },
  extends: 'eslint:recommended',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    'no-unused-vars': ['error', { 'varsIgnorePattern': '^(taskFormEl|taskInputEl|taskListEl|tasksCountEl|clearCompletedEl|emptyStateEl|updateTaskStatus|getTasksByStatus|setView|getView|TASK_STATUS|currentView)$' }],
    'semi': ['error', 'always'],
    'quotes': ['error', 'single', { 'avoidEscape': true }]
  },
  globals: {
    document: 'readonly',
    window: 'readonly'
  }
};
