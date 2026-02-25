import express from "express";
import { db } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const [[{ waiting }]] = await db.query(
    "SELECT COUNT(*) AS waiting FROM tokens WHERE status='waiting'"
  );

  const [[{ current }]] = await db.query(
    "SELECT token_number FROM tokens WHERE status='waiting' ORDER BY token_number LIMIT 1"
  );

  res.json({
    waiting,
    nowServing: current?.token_number || null
  });
});

export default router;