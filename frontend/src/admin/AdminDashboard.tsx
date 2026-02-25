import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { io } from "socket.io-client";

const socket = io("http://localhost:4000");

export default function AdminDashboard() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadStatus = async () => {
    const res = await fetch(`${API_URL}/admin/status`);
    setStatus(await res.json());
  };

  const serveNext = async () => {
    setLoading(true);
    await fetch(`${API_URL}/admin/serve`, { method: "POST" });
    setLoading(false);
  };

  useEffect(() => {
    loadStatus();

    socket.on("queueUpdated", loadStatus);

    return () => {
      socket.off("queueUpdated");
    };
  }, []);

  return (
    <div style={{ padding: "40px" }}>
      <h1>🧑‍💼 Admin Dashboard</h1>

      {status && (
        <>
          <p>
            <b>Now serving:</b>{" "}
            {status.nowServing ?? "Not started"}
          </p>
          <p>
            <b>Waiting:</b> {status.waiting}
          </p>

          {status.surge && (
            <p style={{ color: "red", fontWeight: "bold" }}>
              ⚠ Surge detected
            </p>
          )}
        </>
      )}

      <br />
      <button onClick={serveNext} disabled={loading}>
        {loading ? "Serving..." : "Serve Next Token"}
      </button>
    </div>
  );
}