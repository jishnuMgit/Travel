import { Router } from "express";
import authRouter from "./AuthRouter";
import companyRouter from "./CompanyRouter";
import menuRouter from "./MenuRouter";
import yearRouter from "./YearRouter";
import ServiceTypeRouter from "./Travel/Setup/ServiceTypeRouter";
import AirlineRouter from "./Travel/Sales/AirlineRoutes";
import TicketSalesRouter from "./Travel/Sales/TicketSalesRoutes";
import ServiceChargePolicyPolicy from './Travel/Setup/ServiceChargePolicyRouter'
import DateTimeRouter from "./common/DateTimeRouter";
import CustomerDivison from './Travel/Setup/CustomerDivisionRouter'
import Budget from './Travel/Sales/BudgetRoutes'
import AdministrationBranchRouter from "./Administration/BranchRouter";
import AdministrationYearRouter from "./Administration/YearRouter";
import AdministrationDocumentRouter from "./Administration/DocumentRouter";
import UserLoginRouter from "./Security/UserLoginRouter";
import UserPermissionMenuRouter from "./Security/UserPermissionMenuRouter";
import UserPermissionBranchRouter from "./Security/UserPermissionBranchRouter";
import UserAuditRouter from "./Security/UserAuditRouter";
import SetDefaultBranchRouter from "./Settings/SetDefaultBranchRouter";
import SetDocumentNoRouter from "./Settings/SetdocumentnoRouter";
import SetActivePeriodRouter from "./Settings/SetActivePeriodRouter";
import SetChartOfAccountRouter from "./Settings/SetChartOfAccountRouter";
import SetPostingAccountRouter from "./Settings/SetPostingAccountRouter";
import ChartOfAccountRouter from "./Finance/Setup/COARouter";
import CustomerRouter from "./Finance/Setup/CustomerRouter";
import CustomerDivisionRouter from "./Finance/Setup/CustomerDivisionRouter";
import CustomerSupplierCountryRouter from "./Finance/Setup/CustomerSupplierCountryRouter";
import SetBranchInfoRouter from "./Settings/SetBranchInfoRouter";
import SetCompanyInfoRouter from "./Settings/SetcompanyinfoRouter";
const router = Router();
router.use("/auth", authRouter);
router.use("/companies", companyRouter);
router.use("/menu", menuRouter);
router.use("/years", yearRouter);
router.use("/service-types", ServiceTypeRouter);
router.use("/airlines", AirlineRouter);
router.use("/ticket-sales", TicketSalesRouter);
router.use("/datetime", DateTimeRouter); // the server date (the page asks for it before a save)
router.use("/ServiceChargePolicy",ServiceChargePolicyPolicy)
router.use("/customer-division",CustomerDivison)
router.use("/budget",Budget)
router.use("/AdministrationBranch", AdministrationBranchRouter);
router.use("/AdministrationYear", AdministrationYearRouter);
router.use("/AdministrationDocument", AdministrationDocumentRouter);
router.use("/UserLogin", UserLoginRouter);
router.use("/user-permission", UserPermissionMenuRouter);
router.use("/user-permission-branch", UserPermissionBranchRouter);
router.use("/UserAudit", UserAuditRouter);
router.use("/DefaultBranch", SetDefaultBranchRouter);
router.use("/DocumentNo", SetDocumentNoRouter);
router.use("/ActivePeriod", SetActivePeriodRouter);
router.use("/SetChartOfAccount", SetChartOfAccountRouter);
router.use("/PostingAccount", SetPostingAccountRouter);
router.use("/coa", ChartOfAccountRouter);
router.use("/customer", CustomerRouter);
router.use("/CustomerDivision", CustomerDivisionRouter); // Customer Division (Finance > Setup)
router.use("/CustomerSupplierCountry", CustomerSupplierCountryRouter);
router.use("/BranchInfo", SetBranchInfoRouter);
router.use("/CompanyInfo", SetCompanyInfoRouter);

export default router;
