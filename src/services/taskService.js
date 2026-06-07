const Task = require('../models/Task');

class TaskService {
  constructor() {
    this.tasks = new Map(); // In-memory storage
  }

  createTask(taskData) {
    const { title, description, status } = taskData;
    
    if (!title || !description) {
      throw new Error('Title and description are required');
    }

    const task = new Task(title, description, status);
    this.tasks.set(task.id, task);
    return task.toJSON();
  }

  getAllTasks(page = 1, limit = 10) {
    const allTasks = Array.from(this.tasks.values()).map(task => task.toJSON());
    
    // Sort by createdAt descending (newest first)
    allTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedTasks = allTasks.slice(startIndex, endIndex);
    
    return {
      tasks: paginatedTasks,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(allTasks.length / limit),
        totalItems: allTasks.length,
        itemsPerPage: limit
      }
    };
  }

  getTaskById(id) {
    const task = this.tasks.get(id);
    if (!task) {
      throw new Error('Task not found');
    }
    return task.toJSON();
  }

  updateTask(id, updateData) {
    const task = this.tasks.get(id);
    if (!task) {
      throw new Error('Task not found');
    }
    
    const oldStatus = task.status;
    task.update(updateData);
    this.tasks.set(id, task);
    
    const updatedTask = task.toJSON();
    
    // Return status change info for WebSocket notification
    return {
      task: updatedTask,
      statusChanged: oldStatus !== updatedTask.status,
      oldStatus
    };
  }

  deleteTask(id) {
    if (!this.tasks.has(id)) {
      throw new Error('Task not found');
    }
    this.tasks.delete(id);
    return { success: true, message: 'Task deleted successfully' };
  }

  filterTasksByStatus(status, page = 1, limit = 10) {
    if (!Task.validateStatus(status)) {
      throw new Error('Invalid status. Use: pending, in-progress, or completed');
    }
    
    const filteredTasks = Array.from(this.tasks.values())
      .filter(task => task.status === status)
      .map(task => task.toJSON())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return {
      tasks: filteredTasks.slice(startIndex, endIndex),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(filteredTasks.length / limit),
        totalItems: filteredTasks.length,
        itemsPerPage: limit
      }
    };
  }

  searchTasksByTitle(searchTerm, page = 1, limit = 10) {
    if (!searchTerm || searchTerm.trim() === '') {
      throw new Error('Search term is required');
    }
    
    const searchLower = searchTerm.toLowerCase();
    const matchedTasks = Array.from(this.tasks.values())
      .filter(task => task.title.toLowerCase().includes(searchLower))
      .map(task => task.toJSON())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return {
      tasks: matchedTasks.slice(startIndex, endIndex),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(matchedTasks.length / limit),
        totalItems: matchedTasks.length,
        itemsPerPage: limit,
        searchTerm
      }
    };
  }

  // For testing/utility purposes
  getAllTasksRaw() {
    return Array.from(this.tasks.values()).map(task => task.toJSON());
  }
}

module.exports = new TaskService();