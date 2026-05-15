import { Router } from "express";

import { chatHealthController } from "./chat.controller";
import {
  challengeVerifyController,
  chatStreamController,
} from "./chat.stream.controller";

export const chatPublicRouter = Router();

chatPublicRouter.get("/health", chatHealthController);
chatPublicRouter.post("/challenge/verify", challengeVerifyController);
chatPublicRouter.post("/stream", chatStreamController);
