const { v4: uuidv4 } = require('uuid');

class Task {
  constructor(title, description, status = 'pending') {
    this.id = uuidv4();
    this.title = title;
    this.description = description;
    this.status = status;
    this.createdAt = new Date().toISOString();
  }

  static validateStatus(status) {
    const validStatuses = ['pending', 'in-progress', 'completed'];
    return validStatuses.includes(status);
  }

  update({ title, description, status }) {
    if (title !== undefined) this.title = title;
    if (description !== undefined) this.description = description;
    if (status !== undefined && Task.validateStatus(status)) this.status = status;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      status: this.status,
      createdAt: this.createdAt
    };
  }
}

module.exports = Task;