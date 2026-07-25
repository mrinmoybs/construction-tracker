import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import Charts from "./Charts";

export default function ProjectDashboard() {
  const { id } = useParams();
  const { refreshKey } = useApp();
  const [project, setProject] = useState(null);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    api.getProject(id).then(setProject).catch(console.error);
    api.getTransactions(id).then(setTransactions).catch(console.error);
  }, [id, refreshKey]);

  if (!project) return <div className="text-center py-10 text-gray-400">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link to="/" className="text-blue-600 text-sm hover:underline">&larr; Projects</Link>
          <h1 className="text-2xl font-bold text-gray-800 mt-1">{project.name}</h1>
          {project.description && <p className="text-gray-500 text-sm">{project.description}</p>}
        </div>
        <div className="flex gap-3">
          <Link to={`/project/${id}/transactions`} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm">+ Transaction</Link>
          <Link to={`/project/${id}/persons`} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">Manage Partners</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Total Investment</span><p className="text-xl font-bold text-gray-800">₹{project.total_investment?.toLocaleString()}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Total Expense</span><p className="text-xl font-bold text-gray-800">₹{project.total_expense?.toLocaleString()}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Total Income</span><p className="text-xl font-bold text-gray-800">₹{project.total_income?.toLocaleString()}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><span className="text-gray-500 text-sm">Net Position</span><p className={`text-xl font-bold ${project.net_position >= 0 ? "text-green-600" : "text-red-600"}`}>₹{project.net_position?.toLocaleString()}</p></div>
      </div>

      {project.persons && (
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <h2 className="text-lg font-semibold mb-3">Partner Contributions</h2>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-gray-500"><th className="text-left py-2">Name</th><th className="text-right py-2">Credit</th><th className="text-right py-2">Debit</th><th className="text-right py-2">Balance</th><th className="text-right py-2">Share %</th></tr></thead>
            <tbody>
              {project.persons.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 font-medium">
                    <Link to={`/persons/${p.id}/ledger`} className="text-blue-600 hover:underline">{p.name}</Link>
                  </td>
                  <td className="py-2 text-right">₹{Number(p.credit).toLocaleString()}</td>
                  <td className="py-2 text-right">₹{Number(p.debit).toLocaleString()}</td>
                  <td className={`py-2 text-right font-medium ${p.balance >= 0 ? "text-green-600" : "text-red-600"}`}>₹{Number(p.balance).toLocaleString()}</td>
                  <td className="py-2 text-right">{p.investment_percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Charts transactions={transactions} persons={project.persons} />

      <div className="text-center py-6">
        <Link to={`/project/${id}/transactions`} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
          Manage Transactions
        </Link>
      </div>
    </div>
  );
}