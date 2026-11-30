import express from "express";

import {
  getCompanyList,
  getCompanyDetails,
  saveCompanyDetails,
} from "../../controllers/Settings/SetcompanyinfoController";

const router = express.Router();

router.get("/getCompanyList", getCompanyList);
router.post("/getCompanyDetails", getCompanyDetails);
router.post("/saveCompanyDetails", saveCompanyDetails);

export default router;
