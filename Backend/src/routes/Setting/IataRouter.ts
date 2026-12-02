import { Router } from "express";
import { getIataCombo } from "../../controllers/Setting/IataController";

const IataRouter = Router();

IataRouter.get("/", getIataCombo);

 
export default IataRouter;
