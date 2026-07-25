import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";

export default function PersonLedger() {
  const { id } = useParams();
  const [ledger, setLedger] = useState(null);
  const [projectId, setProjectId] = useState(null);

  useEffect(() => {
    api.getPersonLedger(id).then((data) => {
      setLedger(data);
      if (data.person?.project_id) {
        setProjectId(data.person.project_id);
      } else {
        api.getPerson(id).then((person) => {
          setProjectId(person.project_id);
        }).catch(console.error);
      }
    }).catch(console.error);
  }, [id]);

  if (!ledger) return <div className="text-center py-10 text-gray-400">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4 no-print">
        <Link to={projectId ? `/project/${projectId}` : "/"} className="text-blue-600 text-sm hover:underline">&larr; Back</Link>
        <button onClick={() => window.print()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
          Print
        </button>
      </div>
      <h1 className="text-2xl font-bold text-gray-800 mt-1">{ledger.person.name}</h1>
      <p className="text-gray-500 text-sm mb-6">{ledger.person.role}</p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Total Credit</span><p className="text-xl font-bold text-green-600">₹{ledger.total_credit?.toLocaleString()}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Total Debit</span><p className="text-xl font-bold text-red-600">₹{ledger.total_debit?.toLocaleString()}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Net Balance</span><p className={`text-xl font-bold ${ledger.net_balance >= 0 ? "text-green-600" : "text-red-600"}`}>₹{ledger.net_balance?.toLocaleString()}</p></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold mb-3 text-green-700">Credit Side (Contributions)</h2>
          {ledger.credit_transactions.length === 0 ? (
            <p className="text-gray-400">No credit entries</p>
          ) : (
<table className="w-full text-sm">
                <thead><tr className="border-b text-gray-500"><th className="text-left py-2">Date</th><th className="text-left py-2">Category</th><th className="text-left py-2">Description</th><th className="text-right py-2">Amount</th></tr></thead>
                <tbody>
                  {ledger.credit_transactions.map((t) => (
                    <tr key={t.id} className="border-b">
                      <td className="py-2">{new Date(t.date).toLocaleDateString()}</td>
                      <td className="py-2">{t.category}</td>
                      <td className="py-2 text-gray-500">{t.description}</td>
                      <td className="text-right py-2 font-medium">₹{t.amount?.toLocaleString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold mb-3 text-red-700">Debit Side (Withdrawals/Income)</h2>
          {ledger.debit_transactions.length === 0 ? (
            <p className="text-gray-400">No debit entries</p>
          ) : (
<table className="w-full text-sm">
                <thead><tr className="border-b text-gray-500"><th className="text-left py-2">Date</th><th className="text-left py-2">Type</th><th className="text-left py-2">Sender</th><th className="text-left py-2">Description</th><th className="text-right py-2">Amount</th></tr></thead>
                <tbody>
                  {ledger.debit_transactions.map((t) => (
                    <tr key={t.id} className="border-b">
                      <td className="py-2">{new Date(t.date).toLocaleDateString()}</td>
                      <td className="py-2">{t.type}</td>
                      <td className="py-2">{t.counterparty?.name || "—"}</td>
                      <td className="py-2 text-gray-500">{t.description}</td>
                      <td className="text-right py-2 font-medium">₹{t.amount?.toLocaleString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}