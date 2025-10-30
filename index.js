const express = require('express');
const app = express();

app.use(express.json());

let tasks = [];
let taskIdCounter = 1;

const loggerMiddleware = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${req.method} ${req.url} ${timestamp}`);
  next();
};

const validationMiddleware = (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    if (req.method === 'POST') {
      if (!req.body.title || !req.body.description) {
        return res.status(400).json({
          success: false,
          message: 'Title and description are required'
        });
      }
    }
    if (req.method === 'PUT') {
      if (req.body.title === '' || req.body.description === '') {
        return res.status(400).json({
          success: false,
          message: 'Title and description cannot be empty'
        });
      }
    }
  }
  next();
};

app.use(loggerMiddleware);
app.use(validationMiddleware);

app.post('/tasks', (req, res) => {
  try {
    const { title, description, status = 'pending' } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }

    const newTask = {
      id: taskIdCounter++,
      title,
      description,
      status,
      createdAt: new Date()
    };

    tasks.push(newTask);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.get('/tasks', (req, res) => {
  try {
    let filteredTasks = [...tasks];

    if (req.query.status) {
      filteredTasks = filteredTasks.filter(task => task.status === req.query.status);
    }

    if (req.query.sort === 'createdAt') {
      filteredTasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    res.status(200).json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: filteredTasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.get('/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task retrieved successfully',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.put('/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (req.body.status) {
      const validStatuses = ['pending', 'in-progress', 'completed'];
      if (!validStatuses.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status value'
        });
      }
      task.status = req.body.status;
    }

    if (req.body.title !== undefined) {
      task.title = req.body.title;
    }

    if (req.body.description !== undefined) {
      task.description = req.body.description;
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.delete('/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const deletedTask = tasks.splice(taskIndex, 1);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: deletedTask[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
