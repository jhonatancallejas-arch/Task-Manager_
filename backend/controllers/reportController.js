const Task = require('../models/Task');
const User = require('../models/User');
const excelJS = require('exceljs');

// @desc Exportar todas las tareas a Excel
const exportTasksReport = async (req, res) => {
  try {
    const tasks = await Task.find().populate('assignedTo', 'name email');

    const workbook = new excelJS.Workbook();
    const worksheet = workbook.addWorksheet('Tasks Report');

    worksheet.columns = [
      { header: 'Task ID', key: '_id', width: 25 },
      { header: 'Título', key: 'title', width: 30 },
      { header: 'Descripción', key: 'description', width: 50 },
      { header: 'Prioridad', key: 'priority', width: 15 },
      { header: 'Estado', key: 'status', width: 20 },
      { header: 'Fecha límite', key: 'dueDate', width: 20 },
      { header: 'Asignado a', key: 'assignedTo', width: 30 },
    ];

    tasks.forEach((task) => {
      const assignedTo = task.assignedTo
        ? `${task.assignedTo.name} (${task.assignedTo.email})`
        : 'Sin asignar';

      worksheet.addRow({
        _id: task._id.toString(),
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ? task.dueDate.toISOString().split('T')[0] : '',
        assignedTo,
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=tasks_report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar reporte', error: error.message });
  }
};

// @desc Exportar tareas agrupadas por usuario
const exportUsersReport = async (req, res) => {
  try {
    const users = await User.find();
    const tasks = await Task.find().populate('assignedTo', 'name email');

    const userTaskMap = {};

    users.forEach((u) => {
      userTaskMap[u._id] = {
        name: u.name,
        email: u.email,
        tasksCount: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        completedTasks: 0,
      };
    });

    tasks.forEach((t) => {
      if (t.assignedTo && userTaskMap[t.assignedTo._id]) {
        userTaskMap[t.assignedTo._id].tasksCount++;
        if (t.status === 'Pendiente') userTaskMap[t.assignedTo._id].pendingTasks++;
        else if (t.status === 'En progreso') userTaskMap[t.assignedTo._id].inProgressTasks++;
        else if (t.status === 'Completado') userTaskMap[t.assignedTo._id].completedTasks++;
      }
    });

    const workbook = new excelJS.Workbook();
    const worksheet = workbook.addWorksheet('User Tasks Report');

    worksheet.columns = [
      { header: 'Nombre del Usuario', key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 40 },
      { header: 'Total de Tareas', key: 'tasksCount', width: 20 },
      { header: 'Pendientes', key: 'pendingTasks', width: 20 },
      { header: 'En progreso', key: 'inProgressTasks', width: 20 },
      { header: 'Completadas', key: 'completedTasks', width: 20 },
    ];

    Object.values(userTaskMap).forEach((data) => worksheet.addRow(data));

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=user_tasks_report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar reporte', error: error.message });
  }
};

module.exports = {
  exportTasksReport,
  exportUsersReport,
};
