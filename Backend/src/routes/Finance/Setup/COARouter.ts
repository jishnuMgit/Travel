import { Router } from "express";

import { requireAuthentication as authenticate } from "../../../middleware/AuthMiddleware";

import {
  createChartOfAccount,
  deleteChartOfAccount,
  getChartOfAccount,
  getChartOfAccountTree,
  getNextAccountId,
  updateChartOfAccount,
} from "../../../controllers/Finance/Setup/COAController";

const router = Router();

router.use(authenticate);

router.get("/", getChartOfAccountTree);
router.get("/next-id", getNextAccountId); // keep above "/:accountId"

router.get("/:accountId", getChartOfAccount);
router.post("/", createChartOfAccount);
router.put("/:accountId", updateChartOfAccount);
router.delete("/:accountId", deleteChartOfAccount);

export default router;
