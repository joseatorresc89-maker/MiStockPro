import { Routes, Route } from "react-router-dom";
import DynamicIslandPro from "./components/DynamicIslandPro";
import AdminApprovalListener from "./components/AdminApprovalListener";
import { useUi } from "./context/UiContext";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Home from "./pages/Home";

function Pending() {
  return (
    <div style={{ padding: 20 }}>
      <h2>Cuenta pendiente</h2>
      <p>Tu registro fue enviado. Cuando el administrador te apruebe, podrás entrar.</p>
    </div>
  );
}

function Protected({ children, requireAdmin = false }) {
  const { user, isAdmin, role, claims } = useAuth();

  if (!user) return <Login />;
  const approved = isAdmin || role === "admin" || role === "user" || claims?.role === "user";
  if (!approved) return <Pending />;
  if (requireAdmin && !isAdmin) return <Home />;
  return children;
}

export default function App() {
  const { islandEvent } = useUi();
  const { isAdmin } = useAuth();

  return (
    <>
      <DynamicIslandPro event={islandEvent} />
      

      <Routes>
        <Route path="/" element={<Protected><Home /></Protected>} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Protected requireAdmin={true}><Admin /></Protected>} />
      </Routes>
    </>
  );
}



