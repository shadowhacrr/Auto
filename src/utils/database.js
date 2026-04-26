const fs = require('fs').promises;
const path = require('path');

const DB_DIR = path.join(__dirname, '../database');

const FILES = {
  USERS: path.join(DB_DIR, 'users.json'),
  PROJECTS: path.join(DB_DIR, 'projects.json'),
  STATS: path.join(DB_DIR, 'stats.json'),
  SETTINGS: path.join(DB_DIR, 'settings.json'),
  PENDING_VIEWS: path.join(DB_DIR, 'pending_views.json'),
  VIEW_LOGS: path.join(DB_DIR, 'view_logs.json'),
};

// Initialize database files if they don't exist
async function initDB() {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    for (const file of Object.values(FILES)) {
      try {
        await fs.access(file);
      } catch {
        await fs.writeFile(file, JSON.stringify([], null, 2));
      }
    }
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

// Read JSON file
async function readDB(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Write JSON file
async function writeDB(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Get user by ID
async function getUser(userId) {
  const users = await readDB(FILES.USERS);
  return users.find(u => u.id === userId);
}

// Create or update user
async function saveUser(user) {
  const users = await readDB(FILES.USERS);
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = { ...users[index], ...user, updatedAt: new Date().toISOString() };
  } else {
    users.push({
      ...user,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  await writeDB(FILES.USERS, users);
  return index >= 0 ? users[index] : users[users.length - 1];
}

// Get all users
async function getAllUsers() {
  return readDB(FILES.USERS);
}

// Add project
async function addProject(project) {
  const projects = await readDB(FILES.PROJECTS);
  project.id = Date.now().toString();
  project.createdAt = new Date().toISOString();
  projects.push(project);
  await writeDB(FILES.PROJECTS, projects);
  return project;
}

// Get user projects
async function getUserProjects(userId) {
  const projects = await readDB(FILES.PROJECTS);
  return projects.filter(p => p.userId === userId);
}

// Get all projects
async function getAllProjects() {
  return readDB(FILES.PROJECTS);
}

// Delete project
async function deleteProject(projectId) {
  const projects = await readDB(FILES.PROJECTS);
  const filtered = projects.filter(p => p.id !== projectId);
  await writeDB(FILES.PROJECTS, filtered);
}

// Update project
async function updateProject(projectId, updates) {
  const projects = await readDB(FILES.PROJECTS);
  const index = projects.findIndex(p => p.id === projectId);
  if (index >= 0) {
    projects[index] = { ...projects[index], ...updates, updatedAt: new Date().toISOString() };
    await writeDB(FILES.PROJECTS, projects);
    return projects[index];
  }
  return null;
}

// Get stats
async function getStats() {
  return readDB(FILES.STATS);
}

// Update stats
async function updateStats(updates) {
  const stats = await readDB(FILES.STATS);
  const index = stats.findIndex(s => s.id === 'global');
  if (index >= 0) {
    stats[index] = { ...stats[index], ...updates, updatedAt: new Date().toISOString() };
  } else {
    stats.push({ id: 'global', ...updates, createdAt: new Date().toISOString() });
  }
  await writeDB(FILES.STATS, stats);
  return stats[index] || stats[stats.length - 1];
}

// Get user stats
async function getUserStats(userId) {
  const stats = await readDB(FILES.STATS);
  return stats.find(s => s.userId === userId);
}

// Save user stats
async function saveUserStats(userId, updates) {
  const stats = await readDB(FILES.STATS);
  const index = stats.findIndex(s => s.userId === userId);
  if (index >= 0) {
    stats[index] = { ...stats[index], ...updates, updatedAt: new Date().toISOString() };
  } else {
    stats.push({
      userId,
      ...updates,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  await writeDB(FILES.STATS, stats);
}

// Global settings
async function getSettings() {
  const settings = await readDB(FILES.SETTINGS);
  return settings[0] || {};
}

async function saveSettings(settings) {
  await writeDB(FILES.SETTINGS, [settings]);
}

// Add pending view task
async function addPendingView(task) {
  const pending = await readDB(FILES.PENDING_VIEWS);
  task.id = Date.now().toString();
  task.createdAt = new Date().toISOString();
  pending.push(task);
  await writeDB(FILES.PENDING_VIEWS, pending);
  return task;
}

// Get pending views
async function getPendingViews() {
  return readDB(FILES.PENDING_VIEWS);
}

// Remove pending view
async function removePendingView(taskId) {
  const pending = await readDB(FILES.PENDING_VIEWS);
  const filtered = pending.filter(p => p.id !== taskId);
  await writeDB(FILES.PENDING_VIEWS, filtered);
}

// Log view delivery
async function logViewDelivery(log) {
  const logs = await readDB(FILES.VIEW_LOGS);
  log.id = Date.now().toString();
  log.createdAt = new Date().toISOString();
  logs.push(log);
  await writeDB(FILES.VIEW_LOGS, logs);
}

// Get view logs for user
async function getUserViewLogs(userId) {
  const logs = await readDB(FILES.VIEW_LOGS);
  return logs.filter(l => l.userId === userId);
}

module.exports = {
  initDB,
  getUser,
  saveUser,
  getAllUsers,
  addProject,
  getUserProjects,
  getAllProjects,
  deleteProject,
  updateProject,
  getStats,
  updateStats,
  getUserStats,
  saveUserStats,
  getSettings,
  saveSettings,
  addPendingView,
  getPendingViews,
  removePendingView,
  logViewDelivery,
  getUserViewLogs,
  FILES,
};
