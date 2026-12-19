import {
  createDepartment,
  deleteDepartmentById,
  listDepartments,
} from '../models/departmentModel.js';

export const getDepartments = async (req, res) => {
  try {
    const departments = await listDepartments();
    return res.status(200).json({ departments });
  } catch (error) {
    console.error('Get departments error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while fetching departments.' });
  }
};

export const addDepartment = async (req, res) => {
  try {
    const { name, code, managerName = '', budget = 0 } = req.body;

    if (!name?.trim() || !code?.trim()) {
      return res
        .status(400)
        .json({ message: 'Department name and code are required.' });
    }

    const numericBudget = Number(budget);
    if (Number.isNaN(numericBudget) || numericBudget < 0) {
      return res
        .status(400)
        .json({ message: 'Budget must be a non-negative number.' });
    }

    const department = await createDepartment({
      name: name.trim(),
      code: code.trim(),
      managerName: managerName.trim(),
      budget: numericBudget,
    });

    return res.status(201).json({
      message: 'Department created successfully.',
      department,
    });
  } catch (error) {
    if (error.code === '23505') {
      return res
        .status(409)
        .json({ message: 'Department name or code already exists.' });
    }
    console.error('Create department error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while creating department.' });
  }
};

export const removeDepartment = async (req, res) => {
  try {
    const departmentId = Number(req.params.id);
    if (!Number.isInteger(departmentId)) {
      return res.status(400).json({ message: 'Invalid department ID.' });
    }

    const deleted = await deleteDepartmentById(departmentId);
    if (!deleted) {
      return res.status(404).json({ message: 'Department not found.' });
    }

    return res.status(200).json({ message: 'Department deleted successfully.' });
  } catch (error) {
    console.error('Delete department error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while deleting department.' });
  }
};
