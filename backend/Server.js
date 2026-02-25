import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import predictRoutes from "./routes/predict.routes.js";
import tokenRoutes from "./routes/token.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import statusRoutes from "./routes/status.routes.js";
import adminStatusRoutes from "./routes/admin.status.routes.js";
import { db } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

/* Attach io to app so routes can use it */
app.set("io", io);

/* Routes */
app.use("/predict", predictRoutes);
app.use("/token", tokenRoutes);
app.use("/admin", adminRoutes);
app.use("/status", statusRoutes);
app.use("/admin/status", adminStatusRoutes);


/* Socket connection */
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

server.listen(4000, () => {
  console.log("Backend + Socket.io running on http://localhost:4000");
});