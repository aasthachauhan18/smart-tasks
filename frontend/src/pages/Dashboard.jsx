import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "pending",
    dueDate: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await API.get(
        `/tasks?search=${encodeURIComponent(search)}&status=${filterStatus}`
      );

      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch tasks error:", err);
      setError(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [search, filterStatus]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      status: "pending",
      dueDate: ""
    });
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        status: formData.status,
        dueDate: formData.dueDate || null
      };

      if (!payload.title) {
        setError("Task title is required");
        return;
      }

      if (editingId) {
        await API.put(`/tasks/${editingId}`, payload);
      } else {
        await API.post("/tasks", payload);
      }

      resetForm();
      fetchTasks();
    } catch (err) {
      console.error("Submit task error:", err);
      setError(err.response?.data?.message || "Failed to save task");
    }
  };

  const handleEdit = (task) => {
    setEditingId(task._id);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "pending",
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      await API.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      console.error("Delete task error:", err);
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  const handleToggleStatus = async (task) => {
    try {
      setError("");

      const newStatus = task.status === "completed" ? "pending" : "completed";

      await API.put(`/tasks/${task._id}`, {
        title: task.title,
        description: task.description || "",
        dueDate: task.dueDate ? task.dueDate.split("T")[0] : null,
        status: newStatus
      });

      fetchTasks();
    } catch (err) {
      console.error("Toggle status error:", err);
      setError(err.response?.data?.message || "Failed to update task status");
    }
  };

  return (
    <div className="dashboard-page">
      <Navbar />

      <div className="dashboard-container">
        <div className="form-section">
          <h2>{editingId ? "Update Task" : "Create New Task"}</h2>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit} className="task-form">
            <input
              type="text"
              name="title"
              placeholder="Task title"
              value={formData.title}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Task description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
            />

            <div className="form-actions">
              <button type="submit" className="primary-btn">
                {editingId ? "Update Task" : "Add Task"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="list-section">
          <div className="filters">
            <input
              type="text"
              placeholder="Search task..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {loading ? (
            <p className="empty-msg">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-msg">No tasks found</p>
          ) : (
            <div className="task-grid">
              {tasks.map((task) => (
                <div className="task-card" key={task._id}>
                  <div className="task-top">
                    <h3>{task.title}</h3>
                    <span
                      className={`badge ${
                        task.status === "completed" ? "completed" : "pending"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <p className="task-desc">
                    {task.description || "No description added"}
                  </p>

                  <div className="task-meta">
                    <small>
                      Due:{" "}
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "No due date"}
                    </small>
                  </div>

                  <div className="task-actions">
                    <button
                      type="button"
                      className={
                        task.status === "completed"
                          ? "warning-btn"
                          : "success-btn"
                      }
                      onClick={() => handleToggleStatus(task)}
                    >
                      {task.status === "completed"
                        ? "Move to Pending"
                        : "Mark Completed"}
                    </button>

                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => handleEdit(task)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="danger-btn"
                      onClick={() => handleDelete(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;