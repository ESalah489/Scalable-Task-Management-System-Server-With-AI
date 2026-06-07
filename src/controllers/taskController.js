const taskService = require('../services/taskService');

class TaskController {
  createTask(req, res, next) {
    try {
      const task = taskService.createTask(req.body);
      res.status(201).json({
        success: true,
        data: task,
        message: 'Task created successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  getAllTasks(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      
      const result = taskService.getAllTasks(page, limit);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  getTaskById(req, res, next) {
    try {
      const task = taskService.getTaskById(req.params.id);
      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      next(error);
    }
  }

  updateTask(req, res, next) {
    try {
      const result = taskService.updateTask(req.params.id, req.body);
      res.status(200).json({
        success: true,
        data: result.task,
        statusChanged: result.statusChanged,
        oldStatus: result.oldStatus,
        message: 'Task updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  deleteTask(req, res, next) {
    try {
      const result = taskService.deleteTask(req.params.id);
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }

  filterByStatus(req, res, next) {
    try {
      const { status } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      
      const result = taskService.filterTasksByStatus(status, page, limit);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  searchByTitle(req, res, next) {
    try {
      const { q } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      
      const result = taskService.searchTasksByTitle(q, page, limit);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();