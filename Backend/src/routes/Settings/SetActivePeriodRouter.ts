import express from "express";

import { requireAuthentication as authenticate } from "../../middleware/AuthMiddleware";
import {
  getActivePeriodList,
  saveActivePeriod,
} from "../../controllers/Settings/SetActivePeriodController";

const router = express.Router();

// behind the session check: what a user sees depends on WHO is logged in
// (only the branches that user has a right to)
router.get("/getActivePeriodList", authenticate, getActivePeriodList);
router.post("/saveActivePeriod", authenticate, saveActivePeriod);

export default router;
