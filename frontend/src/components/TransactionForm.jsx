import { useState, useEffect, useRef } from "react";
import { api } from "../api";
import { useApp } from "../context/AppContext";

export default function TransactionForm({ projectId, persons, onDone, editTransaction, onCancel }) {
  const { addToast } = useApp();
  const [form, setForm] = useState(
    editTransaction
      ? {
          person_id: editTransaction.person_id.toString(),
          counterparty_person_id: editTransaction.counterparty_person_id ? editTransaction.counterparty_person_id.toString() : "",
          type: editTransaction.type,
          side: editTransaction.side,
          amount: editTransaction.amount.toString(),
          category: editTransaction.category || "",
          description: editTransaction.description || "",
          date: new Date(editTransaction.date).toISOString().slice(0, 10),
        }
      : {
          person_id: "",
          counterparty_person_id: "",
          type: "investment",
          side: "credit",
          amount: "",
          category: "",
          description: "",
          date: new Date().toISOString().slice(0, 10),
        }
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const amountRef = useRef(null);

  useEffect(() => {
    setForm(
      editTransaction
        ? {
            person_id: editTransaction.person_id.toString(),
            counterparty_person_id: editTransaction.counterparty_person_id ? editTransaction.counterparty_person_id.toString() : "",
            type: editTransaction.type,
            side: editTransaction.side,
            amount: editTransaction.amount.toString(),
            category: editTransaction.category || "",
            description: editTransaction.description || "",
            date: new Date(editTransaction.date).toISOString().slice(0, 10),
          }
        : {
            person_id: "",
            counterparty_person_id: "",
            type: "investment",
            side: "credit",
            amount: "",
            category: "",
            description: "",
            date: new Date().toISOString().slice(0, 10),
          }
    );
  }, [editTransaction]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (name === "type" && value === "income") setForm((f) => ({ ...f, side: "debit" }));
    else if (name === "type" && value !== "income" && value !== "transfer") setForm((f) => ({ ...f, side: "credit" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = {
        project_id: Number(projectId),
        person_id: Number(form.person_id),
        counterparty_person_id: form.counterparty_person_id ? Number(form.counterparty_person_id) : undefined,
        type: form.type,
        side: form.side,
        amount: Number(form.amount),
        category: form.category || null,
        description: form.description || null,
        date: form.date,
      };
      if (editTransaction) {
        await api.updateTransaction(editTransaction.id, payload);
        addToast("Transaction updated successfully");
      } else {
        await api.createTransaction(payload);
        addToast("Transaction created successfully");
      }
      onDone();
      if (!editTransaction) { amountRef.current?.focus(); amountRef.current?.select(); }
    } catch (err) {
      addToast(err.message, "error");
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow mb-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">
        {editTransaction ? "Edit Transaction" : "New Transaction"}
      </h2>

      {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Type</label>
          <select name="type" value={form.type} onChange={handleChange} className="w-full border rounded-lg px-4 py-2">
            <option value="investment">Direct Investment</option>
            <option value="expense">Indirect Investment (Expense)</option>
            <option value="income">Income</option>
            <option value="transfer">Transfer Between Partners</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Person</label>
          <select name="person_id" value={form.person_id} onChange={handleChange} required className="w-full border rounded-lg px-4 py-2">
            <option value="">Select person</option>
            {persons.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        {form.type === "transfer" && (
          <div>
            <label className="block text-sm text-gray-600 mb-1">Counterparty (Receiver/Sender)</label>
            <select name="counterparty_person_id" value={form.counterparty_person_id} onChange={handleChange} required className="w-full border rounded-lg px-4 py-2">
              <option value="">Select person</option>
              {persons.filter((p) => p.id !== Number(form.person_id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm text-gray-600 mb-1">Amount (₹)</label>
          <input ref={amountRef} type="number" name="amount" value={form.amount} onChange={handleChange} min="0.01" step="0.01" required placeholder="0.00" autoFocus className="w-full border rounded-lg px-4 py-2" />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Date</label>
          <input type="date" name="date" value={form.date} onChange={handleChange} required className="w-full border rounded-lg px-4 py-2" />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Category / Tag</label>
          <input type="text" name="category" value={form.category} onChange={handleChange} placeholder="e.g. Materials, Labor" className="w-full border rounded-lg px-4 py-2" />
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-600 mb-1">Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} rows={2} placeholder="Optional description" className="w-full border rounded-lg px-4 py-2" />
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
          {loading ? "Saving..." : editTransaction ? "Update Transaction" : "Save Transaction"}
        </button>
        <button type="button" onClick={onCancel || onDone} className="text-gray-500 hover:text-gray-700">Cancel</button>
      </div>
    </form>
  );
}
