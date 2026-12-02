import express from "express";

import { requireAuthentication as authenticate } from "../../middleware/AuthMiddleware";
import {
  getBranch,
  saveBranch,
} from "../../controllers/Administration/BranchController";

const router = express.Router();

// behind the session check: the user (and so "is this the administrator?")
// comes from the session
router.get("/getBranch", authenticate, getBranch);
router.post("/saveBranch", authenticate, saveBranch);

export default router;
