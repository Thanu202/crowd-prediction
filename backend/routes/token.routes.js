import express from "express";
import { db } from "../db.js";
import { updateArrivalStats } from "../utils/hourlyStats.js";
import { detectSurge } from "../utils/surgeDetector.js";
const router = express.Router();

router.post("/", async (req, res) => {
  const { travelMinutes } = req.body;

  const arrivalTime = new Date(Date.now() + travelMinutes * 60000);
  const expiresAt = new Date(arrivalTime.getTime() + 15 * 60000);

  const [[{ max }]] = await db.query(
    "SELECT MAX(token_number) AS max FROM tokens"
  );

  const tokenNumber = (max || 0) + 1;

  await db.query(
    "INSERT INTO tokens (token_number, arrival_time, expires_at) VALUES (?,?,?)",
    [tokenNumber, arrivalTime, expiresAt]
  );
  await updateArrivalStats();
  await detectSurge();

  // 🔔 FORCE EMIT
  const io = req.app.get("io");
  console.log("🔔 Emitting queueUpdated (TOKEN CREATED)");
  io.emit("queueUpdated");

  res.json({ tokenNumber, arrivalTime, expiresAt });
});

export default router;