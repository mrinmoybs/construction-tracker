import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.getProjects().then(setProjects).catch(console.error);
  }, []);

  function startEdit(p) {
    setEditingId(p.id);
    setEditName(p.name);
    setEditDescription(p.description || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
  }

  async function handleSaveEdit(id) {
    try {
      await api.updateProject(id, { name: editName, description: editDescription });
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, name: editName, description: editDescription } : p))
      );
      cancelEdit();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    try {
      const p = await api.createProject({ name, description });
      setName("");
      setDescription("");
      setShowForm(false);
      navigate('/project/' + p.id);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this project and all its data?")) return;
    try {
      await api.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Projects</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + New Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl shadow mb-6 space-y-4">
          <input
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border rounded-lg px-4 py-2"
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg px-4 py-2"
            rows={3}
          />
          <div className="flex gap-3">
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
              Create
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <div key={p.id} className="bg-white rounded-xl shadow p-5 hover:shadow-md transition">
            {editingId === p.id ? (
              <div className="space-y-3">
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full border rounded-lg px-4 py-2"
                />
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2"
                  rows={2}
                />
                <div className="flex gap-2">
                  <button onClick={() => handleSaveEdit(p.id)} className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 text-sm">
                    Save
                  </button>
                  <button onClick={cancelEdit} className="text-gray-500 text-sm hover:underline">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link to={'/project/' + p.id} className="block">
                  <h2 className="text-lg font-semibold text-blue-700">{p.name}</h2>
                  {p.description && <p className="text-gray-500 text-sm mt-1">{p.description}</p>}
                </Link>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-600">Invest: <span className="font-medium text-gray-800">₹{p.total_investment?.toLocaleString()}</span></div>
                  <div className="text-gray-600">Expense: <span className="font-medium text-gray-800">₹{p.total_expense?.toLocaleString()}</span></div>
                  <div className="text-gray-600">Income: <span className="font-medium text-gray-800">₹{p.total_income?.toLocaleString()}</span></div>
                  <div className="text-gray-600">Net: <span className={'font-medium ' + (p.net_position >= 0 ? 'text-green-600' : 'text-red-600')}>₹{p.net_position?.toLocaleString()}</span></div>
                </div>
                <div className="mt-3 text-xs text-gray-400">{p.persons_count} partner(s)</div>
                <div className="mt-3 flex gap-2">
<Link to={'/project/' + p.id} className="text-blue-600 text-sm hover:underline">Open</Link>
                  <Link to={'/project/' + p.id + '/persons'} className="text-blue-600 text-sm hover:underline">Partners</Link>
                  <button onClick={() => startEdit(p)} className="text-yellow-600 text-sm hover:underline">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-500 text-sm hover:underline ml-auto">Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
        {projects.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10">No projects yet. Create one!</p>
        )}
      </div>
    </div>
  );
}
