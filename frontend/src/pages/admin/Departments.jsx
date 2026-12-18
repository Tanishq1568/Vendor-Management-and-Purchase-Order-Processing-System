import { useEffect, useState } from 'react';
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
} from '../../services/departmentService';

const INITIAL_FORM = {
  name: '',
  code: '',
  managerName: '',
  budget: '',
};

const Departments = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await getDepartments();
        setDepartments(data.departments);
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadDepartments();
  }, []);

  const handleChange = ({ target: { name, value } }) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.code.trim()) {
      setStatus({
        type: 'error',
        text: 'Department name and code are required.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    try {
      const data = await createDepartment({
        name: form.name.trim(),
        code: form.code.trim(),
        managerName: form.managerName.trim(),
        budget: form.budget === '' ? 0 : Number(form.budget),
      });

      setDepartments((prev) => [data.department, ...prev]);
      setForm(INITIAL_FORM);
      setStatus({
        type: 'success',
        text: `Department "${data.department.name}" added.`,
      });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    setStatus(null);
    try {
      await deleteDepartment(id);
      setDepartments((prev) => prev.filter((item) => item.id !== id));
      setStatus({ type: 'success', text: `Department "${name}" deleted.` });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Departments</h1>
          <p className="portal-page-subtitle">
            Manage organizational departments and procurement budgets.
          </p>
        </div>
      </div>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">Add Department</h2>
            <p className="portal-card-subtitle">
              Create a department available for employee purchase requests.
            </p>
          </div>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="portal-form-grid">
            <div className="auth-field">
              <label className="auth-label" htmlFor="dept-name">
                Department Name
              </label>
              <input
                id="dept-name"
                name="name"
                className="auth-input"
                type="text"
                placeholder="Engineering"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="dept-code">
                Code
              </label>
              <input
                id="dept-code"
                name="code"
                className="auth-input"
                type="text"
                placeholder="ENG"
                value={form.code}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="dept-manager">
                Manager Name
              </label>
              <input
                id="dept-manager"
                name="managerName"
                className="auth-input"
                type="text"
                placeholder="Department Head"
                value={form.managerName}
                onChange={handleChange}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="dept-budget">
                Annual Budget ($)
              </label>
              <input
                id="dept-budget"
                name="budget"
                className="auth-input"
                type="number"
                min="0"
                step="0.01"
                placeholder="25000"
                value={form.budget}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="portal-actions">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Adding...' : 'Add Department'}
            </button>
          </div>
        </form>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">All Departments</h2>
          </div>
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading departments...</p>
        ) : departments.length === 0 ? (
          <p className="portal-card-subtitle">No departments found.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Manager</th>
                  <th>Budget</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {departments.map(({ id, code, name, managerName, budget }) => (
                  <tr key={id}>
                    <td>
                      <span className="portal-badge">{code}</span>
                    </td>
                    <td>{name}</td>
                    <td>{managerName || '-'}</td>
                    <td>${Number(budget).toLocaleString()}</td>
                    <td>
                      <button
                        type="button"
                        className="portal-btn-danger"
                        onClick={() => handleDelete(id, name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};

export default Departments;
