import express from "express";

import { requireAuthentication as authenticate } from "../../middleware/AuthMiddleware";

import {
  getBranchList,
  getDefaultBranch,
  getAccountList,
  getPostingAccount,
  savePostingAccount,
} from "../../controllers/Settings/SetPostingAccountController";

const router = express.Router();

router.get("/getBranchList", getBranchList);
router.get("/getDefaultBranch", getDefaultBranch);
router.get("/getAccountList", getAccountList);
router.get("/getPostingAccount", getPostingAccount);
// behind the session check: the save needs to know WHO is saving (rights)
router.post("/savePostingAccount", authenticate, savePostingAccount);

export default router;
