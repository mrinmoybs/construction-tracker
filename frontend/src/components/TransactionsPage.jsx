import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import TransactionForm from "./TransactionForm";

export default function TransactionsPage() {
  const { projectId } = useParams();
  const { refreshKey, triggerRefresh } = useApp();
  const [project, setProject] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [persons, setPersons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editTxn, setEditTxn] = useState(null);
  const [filterType, setFilterType] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getProject(projectId).then(setProject).catch(console.error);
    api.getPersons(projectId).then(setPersons).catch(console.error);
  }, [projectId, refreshKey]);

  useEffect(() => {
    api.getTransactions(projectId, filterType ? { type: filterType } : {}).then(setTransactions).catch(console.error);
  }, [projectId, filterType, refreshKey]);

  const filtered = transactions.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      t.person?.name?.toLowerCase().includes(q) ||
      t.type?.toLowerCase().includes(q) ||
      t.side?.toLowerCase().includes(q) ||
      t.category?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q) ||
      t.amount?.toString().includes(q)
    );
  });

  async function handleDelete(txnId) {
    if (!confirm("Delete this transaction?")) return;
    try {
      await api.deleteTransaction(txnId);
      triggerRefresh();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link to={`/project/${projectId}`} className="text-blue-600 text-sm hover:underline">&larr; Back to {project?.name || "Project"}</Link>
          <h1 className="text-2xl font-bold text-gray-800 mt-1">Transactions</h1>
        </div>
        <button onClick={() => { setEditTxn(null); setShowForm(!showForm); }} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm">
          {showForm ? "Cancel" : "+ Transaction"}
        </button>
      </div>

      {showForm && (
        <TransactionForm
          projectId={Number(projectId)}
          persons={persons}
          editTransaction={editTxn}
          onDone={() => {
            if (editTxn) {
              setShowForm(false);
              setEditTxn(null);
            }
            triggerRefresh();
          }}
          onCancel={() => { setShowForm(false); setEditTxn(null); }}
        />
      )}

      <div className="bg-white rounded-xl shadow">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-lg font-semibold">All Transactions</h2>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded px-3 py-1 text-sm w-48"
            />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="border rounded px-3 py-1 text-sm">
              <option value="">All Types</option>
              <option value="investment">Investment</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>
        </div>
        {filtered.length === 0 ? (
          <p className="text-center py-10 text-gray-400">No transactions yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b text-gray-500"><th className="text-left py-3 px-4">Date</th><th className="text-left py-3 px-4">Person</th><th className="text-left py-3 px-4">Type</th><th className="text-left py-3 px-4">Side</th><th className="text-right py-3 px-4">Amount</th><th className="text-left py-3 px-4">Category</th><th className="text-left py-3 px-4">Description</th><th className="text-right py-3 px-4">Actions</th></tr></thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="py-3 px-4 font-medium">{t.person?.name || `Person #${t.person_id}`}</td>
                  <td className="py-3 px-4">{t.type}</td>
                  <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.side === "credit" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{t.side}</span></td>
                  <td className="py-3 px-4 text-right font-medium">₹{t.amount?.toLocaleString()}</td>
                  <td className="py-3 px-4 text-gray-500">{t.category || "—"}</td>
                  <td className="py-3 px-4 text-gray-500 max-w-[200px] truncate">{t.description || "—"}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => { setEditTxn(t); setShowForm(true); }} className="text-yellow-600 hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}