import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context/AppContext";

export default function PersonList() {
  const { projectId } = useParams();
  const { refreshKey, triggerRefresh } = useApp();
  const [persons, setPersons] = useState([]);
  const [project, setProject] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Partner");
  const [contact, setContact] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editContact, setEditContact] = useState("");

  useEffect(() => {
    api.getProject(projectId).then(setProject).catch(console.error);
    api.getPersons(projectId).then(setPersons).catch(console.error);
  }, [projectId, refreshKey]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await api.createPerson({ project_id: Number(projectId), name, role, contact: contact || null });
      setName("");
      setRole("Partner");
      setContact("");
      setShowForm(false);
      triggerRefresh();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Remove this partner and all their transactions?")) return;
    try {
      await api.deletePerson(id);
      triggerRefresh();
    } catch (err) {
      alert(err.message);
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setEditName(p.name);
    setEditRole(p.role);
    setEditContact(p.contact || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditRole("");
    setEditContact("");
  }

  async function handleSaveEdit(id) {
    try {
      await api.updatePerson(id, { name: editName, role: editRole, contact: editContact || null });
      cancelEdit();
      triggerRefresh();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to={"/project/" + projectId} className="text-blue-600 text-sm hover:underline">&larr; Back to Project</Link>
          <h1 className="text-2xl font-bold text-gray-800 mt-1">{project?.name} — Partners</h1>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">+ Add Partner</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl shadow mb-6 space-y-4">
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full border rounded-lg px-4 py-2" />
          <input placeholder="Role (e.g. Partner)" value={role} onChange={(e) => setRole(e.target.value)} className="w-full border rounded-lg px-4 py-2" />
          <input placeholder="Contact (optional)" value={contact} onChange={(e) => setContact(e.target.value)} className="w-full border rounded-lg px-4 py-2" />
          <div className="flex gap-3">
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">Add</button>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow">
        {persons.length === 0 ? (
          <p className="text-center py-10 text-gray-400">No partners added yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b text-gray-500"><th className="text-left py-3 px-4">Name</th><th className="text-left py-3 px-4">Role</th><th className="text-left py-3 px-4">Contact</th><th className="text-right py-3 px-4">Actions</th></tr></thead>
            <tbody>
              {persons.map((p) =>
                editingId === p.id ? (
                  <tr key={p.id} className="border-b bg-yellow-50">
                    <td className="py-2 px-4">
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} required className="w-full border rounded px-2 py-1 text-sm" />
                    </td>
                    <td className="py-2 px-4">
                      <input value={editRole} onChange={(e) => setEditRole(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" />
                    </td>
                    <td className="py-2 px-4">
                      <input value={editContact} onChange={(e) => setEditContact(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" />
                    </td>
                    <td className="py-2 px-4 text-right space-x-2">
                      <button onClick={() => handleSaveEdit(p.id)} className="text-green-600 hover:underline text-sm">Save</button>
                      <button onClick={cancelEdit} className="text-gray-500 hover:underline text-sm">Cancel</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium"><Link to={"/persons/" + p.id + "/ledger"} className="text-blue-600 hover:underline">{p.name}</Link></td>
                    <td className="py-3 px-4">{p.role}</td>
                    <td className="py-3 px-4 text-gray-500">{p.contact || "—"}</td>
                    <td className="py-3 px-4 text-right space-x-3">
                      <Link to={"/persons/" + p.id + "/ledger"} className="text-blue-600 hover:underline text-sm">Ledger</Link>
                      <button onClick={() => startEdit(p)} className="text-yellow-600 hover:underline text-sm">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:underline text-sm">Remove</button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
