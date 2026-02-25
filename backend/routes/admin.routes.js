import express from "express";
import { db } from "../db.js";
import { updateServiceStats } from "../utils/hourlyStats.js";
import { detectSurge } from "../utils/surgeDetector.js";

const router = express.Router();

router.post("/serve", async (req, res) => {
  try {
    // 1. Get next waiting token
    const [[token]] = await db.query(
      "SELECT id, created_at FROM tokens WHERE status='waiting' ORDER BY token_number LIMIT 1"
    );

    if (!token) {
      return res.json({ message: "No tokens to serve" });
    }

    // 2. Mark token as served
    await db.query(
      "UPDATE tokens SET status='served', served_at=NOW() WHERE id=?",
      [token.id]
    );

    // 3. SAFE service time calculation
    const createdAt = token.created_at
      ? new Date(token.created_at).getTime()
      : Date.now();

    const serviceSeconds = Math.max(
      1,
      (Date.now() - createdAt) / 1000
    );

    // 4. Update stats (both are SAFE now)
    await updateServiceStats(serviceSeconds);
    await detectSurge();

    // 5. Emit live update
    const io = req.app.get("io");
    io.emit("queueUpdated");

    // 6. Respond
    res.json({ served: true });
  } catch (error) {
    console.error("❌ Admin serve crashed:", error);

    // IMPORTANT: respond instead of crashing server
    res.status(500).json({
      error: "Internal server error while serving token"
    });
  }
});

export default router;