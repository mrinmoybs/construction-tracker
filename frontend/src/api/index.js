const BASE = "https://sandybrown-lion-525282.hostingersite.com/api";

async function request(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || err.errors?.join(", ") || "Request failed");
  }
  return res.json();
}

export const api = {
  // Projects
  getProjects: () => request("/projects"),
  getProject: (id) => request(`/projects/${id}`),
  createProject: (data) => request("/projects", { method: "POST", body: JSON.stringify(data) }),
  updateProject: (id, data) => request(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: "DELETE" }),

  // Persons
  getPersons: (projectId) => request(`/persons/project/${projectId}`),
  getPerson: (id) => request(`/persons/${id}`),
  getPersonLedger: (id) => request(`/persons/${id}/ledger`),
  createPerson: (data) => request("/persons", { method: "POST", body: JSON.stringify(data) }),
  updatePerson: (id, data) => request(`/persons/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deletePerson: (id) => request(`/persons/${id}`, { method: "DELETE" }),

  // Transactions
  getTransactions: (projectId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/transactions/project/${projectId}${qs ? `?${qs}` : ""}`);
  },
  createTransaction: (data) => request("/transactions", { method: "POST", body: JSON.stringify(data) }),
  updateTransaction: (id, data) => request(`/transactions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: "DELETE" }),
};
