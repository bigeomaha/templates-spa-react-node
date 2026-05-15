import express from "express";
import cors from "cors";
import { chatPublicRouter } from "./api/public/chat/chat.routes";
import { appErrorMiddleware } from "./api/public/chat/chat.stream.controller";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/public/chat", chatPublicRouter);

app.get("/health/api/check", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(appErrorMiddleware);

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`API server running on :${port}`);
});
