import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from "recharts";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function Charts({ transactions = [], persons = [] }) {
  const investmentTxns = transactions.filter((t) => t.type === "investment" && t.side === "credit");
  const expenseTxns = transactions.filter((t) => t.type === "expense" && t.side === "credit");
  const incomeTxns = transactions.filter((t) => t.type === "income" && t.side === "debit");

  const totalInvestment = investmentTxns.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expenseTxns.reduce((s, t) => s + t.amount, 0);
  const totalIncome = incomeTxns.reduce((s, t) => s + t.amount, 0);

  const barData = [
    { name: "Investment", amount: totalInvestment },
    { name: "Expenses", amount: totalExpense },
    { name: "Income", amount: totalIncome },
  ];

  const pieData = persons?.filter((p) => Number(p.balance) > 0).map((p) => ({
    name: p.name,
    value: Number(p.balance),
  })) || [];

  const cashFlowMap = {};
  transactions
    .filter((t) => t.type !== "transfer")
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((t) => {
      const key = new Date(t.date).toISOString().slice(0, 7);
      if (!cashFlowMap[key]) cashFlowMap[key] = 0;
      if (t.side === "credit") cashFlowMap[key] -= t.amount;
      else cashFlowMap[key] += t.amount;
    });
  const lineData = Object.entries(cashFlowMap).map(([month, net]) => ({ month, net: Math.round(net) }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      {pieData.length > 0 && (
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold mb-3">Contribution Share</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="text-lg font-semibold mb-3">Income vs Expenses</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="amount" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {lineData.length > 0 && (
        <div className="bg-white rounded-xl shadow p-5 md:col-span-2">
          <h2 className="text-lg font-semibold mb-3">Cash Flow Over Time</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
