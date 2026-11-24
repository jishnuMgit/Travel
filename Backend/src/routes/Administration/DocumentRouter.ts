import express from "express";

import { requireAuthentication as authenticate } from "../../middleware/AuthMiddleware";
import {
  getDocument,
  saveDocument,
} from "../../controllers/Administration/DocumentController";

const router = express.Router();

// behind the session check: the user (and so "is this the administrator?")
// comes from the session
router.get("/getDocument", authenticate, getDocument);
router.post("/saveDocument", authenticate, saveDocument);

export default router;
