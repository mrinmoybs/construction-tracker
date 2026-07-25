import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Layout from "./components/Layout";
import ProjectList from "./components/ProjectList";
import ProjectDashboard from "./components/ProjectDashboard";
import PersonList from "./components/PersonList";
import PersonLedger from "./components/PersonLedger";
import TransactionsPage from "./components/TransactionsPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<ProjectList />} />
            <Route path="/project/:id" element={<ProjectDashboard />} />
            <Route path="/project/:projectId/persons" element={<PersonList />} />
            <Route path="/project/:projectId/transactions" element={<TransactionsPage />} />
            <Route path="/persons/:id/ledger" element={<PersonLedger />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
