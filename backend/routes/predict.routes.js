import express from "express";
import { predictCrowd } from "../utils/prediction.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { travelMinutes } = req.body;

    if (!travelMinutes) {
      return res.status(400).json({ error: "travelMinutes required" });
    }

    const result = await predictCrowd(Number(travelMinutes));

    res.json({
      note: "Estimate only. Subject to change.",
      ...result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Prediction failed" });
  }
});

export default router;