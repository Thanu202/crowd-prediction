import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { io } from "socket.io-client";

type Props = { onClose: () => void };

/* 🔔 Create socket ONCE (outside component) */
const socket = io("http://localhost:4000");

export default function QueueModal({ onClose }: Props) {
  const [travel, setTravel] = useState<number>(30);
  const [data, setData] = useState<any>(null);
  const [token, setToken] = useState<any>(null);
  const [status, setStatus] = useState<any>(null);

  /* -----------------------------
     Fetch prediction
  ------------------------------ */
  const check = async () => {
    const res = await fetch(`${API_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ travelMinutes: travel })
    });
    setData(await res.json());
  };

  /* -----------------------------
     Get token
  ------------------------------ */
  const getToken = async () => {
    const res = await fetch(`${API_URL}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ travelMinutes: travel })
    });
    setToken(await res.json());
  };

  /* -----------------------------
     Live updates (Stage 1)
  ------------------------------ */
  useEffect(() => {
    socket.on("queueUpdated", async () => {
      const res = await fetch(`${API_URL}/status`);
      const s = await res.json();
      console.log("Live update:", s);
      setStatus(s);
    });

    return () => {
      socket.off("queueUpdated");
    };
  }, []);

  return (
    <div style={overlay}>
      <div style={modal}>
        <button style={closeBtn} onClick={onClose}>✖</button>

        <h2>Before You Leave</h2>

        <input
          type="number"
          value={travel}
          onChange={e => setTravel(Number(e.target.value))}
        />{" "}
        minutes

        <br /><br />
        <button onClick={check}>Check Crowd</button>

        {/* -----------------------------
            Prediction result
        ------------------------------ */}
        {data && (
          <>
            <p><b>Expected crowd:</b> {data.expectedCrowd}</p>
            <p>
              <b>Estimated wait:</b>{" "}
              {data.waitRangeMinutes[0]} – {data.waitRangeMinutes[1]} min
            </p>

            {/* 🟠 STAGE 3 — SURGE WARNING */}
            {data.surge && (
              <p style={{ color: "red", fontWeight: "bold" }}>
                ⚠ Heavy rush detected. Wait time may increase.
              </p>
            )}

            <small>
              Estimate based on{" "}
              <b>{data.basis}</b>. Subject to change.
            </small>

            <br /><br />
            <button onClick={getToken}>Get Token</button>
          </>
        )}

        {/* -----------------------------
            Token details
        ------------------------------ */}
        {token && (
          <>
            <hr />
            <p><b>Your Token:</b> {token.tokenNumber}</p>
            <p>
              Arrival:{" "}
              {new Date(token.arrivalTime).toLocaleTimeString()}
            </p>
          </>
        )}

        {/* -----------------------------
            Live queue status (optional)
        ------------------------------ */}
        {status && (
          <>
            <hr />
            <p>
              <b>Now serving:</b>{" "}
              {status.nowServing ?? "Not started"}
            </p>
            <p>
              <b>People waiting:</b> {status.waiting}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* -----------------------------
   Styles
------------------------------ */
const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const modal: React.CSSProperties = {
  background: "#fff",
  padding: "20px",
  borderRadius: "8px",
  width: "360px",
  position: "relative"
};

const closeBtn: React.CSSProperties = {
  position: "absolute",
  top: "10px",
  right: "10px",
  cursor: "pointer"
};