// routes/customerCountryRoutes.ts
import { Router } from "express";
import { requireAuthentication as authenticate } from "../../../middleware/AuthMiddleware";
import {
  getCountries,
  checkCountryUsed,
  saveCountries,
} from "../../../controllers/Finance/Setup/CustomerSupplierCountryController"

const router = Router();
// router.use(authenticate);
router.get("/", getCountries);
router.get("/used/:id", checkCountryUsed);
router.post("/", saveCountries);

export default router;

