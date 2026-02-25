import { useState } from "react";
import QueueModal from "./components/QueueModal";
import AdminDashboard from "./admin/AdminDashboard";

export default function App() {
  const [view, setView] = useState<"user" | "admin">("user");
  const [openModal, setOpenModal] = useState(false);

  return (
    <div>
      {/* Top navigation */}
      <div style={{ padding: "20px" }}>
        <button onClick={() => setView("user")}>User View</button>
        <button onClick={() => setView("admin")}>Admin View</button>
      </div>

      {/* USER VIEW */}
      {view === "user" && (
        <div style={{ padding: "40px" }}>
          <h1>🍦 Polar Bear Shop</h1>
          <button onClick={() => setOpenModal(true)}>
            Check Crowd & Get Token
          </button>

          {openModal && (
            <QueueModal onClose={() => setOpenModal(false)} />
          )}
        </div>
      )}

      {/* ADMIN VIEW */}
      {view === "admin" && <AdminDashboard />}
    </div>
  );
}