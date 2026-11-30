import { Navigate, Route, Routes } from "react-router-dom";
import HotelSalesPage from "../pages/Travel/Sales/HotelSalesPage";
import TicketSalesPage from "../pages/Travel/Sales/TicketSalesPage";
import OtherServicePage from "../pages/Travel/Sales/OtherServicePage";
import AirlinePage from "../pages/Travel/Sales/AirlinePage";
import RptStockPage from "../pages/Travel/SalesReport/RptCustomerSalesPage";
import RptStaffPage from "../pages/Travel/SalesReport/RptStaffPage";
import RptAirlinePage from "../pages/Travel/SalesReport/RptAirlinePage";
import RptDailyPage from "../pages/Travel/SalesReport/RptDailySalesPage";
import RptBspSalesTicketwisePage from "../pages/Travel/SalesReport/Rptbspsalesticketwisepage";
import RptBSPSalesAirlinewisepage from "../pages/Travel/SalesReport/RptBSPSalesAirlinewisepage";
import RptCustomerWiseProfitPage from "../pages/Travel/SalesReport/Rptcustomerwiseprofitpage";
import SupplierWiseProfitPage from "../pages/Travel/SalesReport/SupplierWiseProfitPage";
import StaffWiseProfitPage from "../pages/Travel/SalesReport/StaffWiseProfitPage";
import AirlineWiseProfitPage from "../pages/Travel/SalesReport/RptAirlineWiseProfitPage";
import BspBillImportExportPage from "../pages/Travel/SalesReport/BspBillImportExportPage";
import B2BInvoicePage from "../pages/Tables/B2BInvoicePage";
import B2CInvoicePage from "../pages/Tables/B2cinvoicepage";
import ServiceChargePolicy from "../pages/Travel/Setup/ServiceChargePolicy";
import ServiceTypePage from "../pages/Travel/Setup/ServiceTypePage";
import LoginPage from "../pages/Auth/LoginPage";
import CustomerDivisionPage from "../pages/Travel/Setup/Customerdivisionpage";
import BudgetPage from "../pages/Travel/Sales/Budgetpage";
import HotelSalesAttachPage from "../pages/Travel/Setup/HotelSalesAttachPage";
import SupplierInvoiceAttachPage from "../pages/Travel/Setup/SupplierInvoiceAttachPage";
import CompanyPage from "../pages/Administration/CompanyPage";
import BranchPage from "../pages/Administration/BranchPage";
import YearPage from "../pages/Administration/YearPage";
import DocumentPage from "../pages/Administration/DocumentPage";
import UserLoginPage from "../pages/Security/UserLogin/UserLoginPage";
import UserPermissionMenuPage from "../pages/Security/UserPermissionMenu/UserPermissionMenuPage";
import UserPermissionBranchPage from "../pages/Security/UserPermissionBranch/UserPermissionBranchPage";
import UserAuditPage from "../pages/Security/UserAudit/UserAuditPage";
import UserTransactionAuditPage from "../pages/Security/UserTransactionAudit/UserTransactionAuditPage";
import SetDefaultBranchPage from "../pages/Settings/SetDefaultBranchPage";
import SetDocumentNoPage from "../pages/Settings/SetDocumentNoPage";
import SetActivePeriodPage from "../pages/Settings/SetActivePeriodPage";
import SetReceivableAgeingPeriodPage from "../pages/Settings/SetReceivableAgeingPeriodPage";
import ChangeLoginYearPage from "../pages/Settings/ChangeLoginYearPage";
import SetChartOfAccountPage from "../pages/Settings/SetChartOfAccountPage";
import SetPostingAccountPage from "../pages/Settings/SetPostingAccountPage";
import SetBranchInfoPage from "../pages/Settings/SetBranchInfoPage";
import SetCompanyInfoPage from "../pages/Settings/SetCompanyInfoPage";
import COAListPage from "../pages/Finance/Setup/COAListPage";
import CustomerListPage from "../pages/Finance/Setup/CustomerListPage";
import CustomerPage from "../pages/Finance/Setup/CustomerPage";
import FinanceCustomerDivisionPage from "../pages/Finance/Setup/CustomerDivisionPage";
import CustomerSupplierCountryPage from "../pages/Finance/Setup/CustomerSupplierCountryPage";
import BudgetCopyPage from "../components/sales/Budget/BudgetCopyPage";
import StaffPage from "../pages/Travel/Setup/StaffPage";
import IataPage from "../pages/Travel/Setup/IataPage";
import SetIataPage from "../pages/Travel/Setup/SetIataPage";
import SetIataOfficeIdPage from "../pages/Travel/Setup/SetIataOfficeIdPage";

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/ticket-sales" element={<TicketSalesPage />} />
    <Route path="/hotel-sales" element={<HotelSalesPage />} />
    <Route path="/" element={<Navigate to="/ticket-sales" replace />} />
    <Route path="*" element={<Navigate to="/ticket-sales" replace />} />
    <Route path="/Other-Service" element={<OtherServicePage />} />
    <Route path="/Airline" element={<AirlinePage />} />
    <Route path="/Report/RptCustomerSales" element={<RptStockPage />} />
    <Route path="/Report/Staff" element={<RptStaffPage />} />
    <Route path="/Report/Airline" element={<RptAirlinePage />} />
    <Route path="/Report/Daily" element={<RptDailyPage />} />
    <Route
      path="/Report/RptBspSalesTicketwisePage"
      element={<RptBspSalesTicketwisePage />}
    />
    <Route
      path="/Report/RptBspSalesAirlinewisePage"
      element={<RptBSPSalesAirlinewisepage />}
    />
    <Route
      path="/Report/CustomerWiseProfit"
      element={<RptCustomerWiseProfitPage />}
    />
    <Route
      path="/Report/SupplierWiseProfit"
      element={<SupplierWiseProfitPage />}
    />
    <Route path="/Report/StaffWiseProfit" element={<StaffWiseProfitPage />} />
    <Route
      path="/Report/AirlineWiseProfit"
      element={<AirlineWiseProfitPage />}
    />
    <Route
      path="/Report/BspBillImportExport"
      element={<BspBillImportExportPage />}
    />
    <Route path="/Tables/B2BInvoice" element={<B2BInvoicePage />} />
    <Route path="/Tables/B2CInvoice" element={<B2CInvoicePage />} />
    <Route
      path="/Setup/ServiceChargePolicy"
      element={<ServiceChargePolicy />}
    />
    <Route path="/Setup/ServiceType" element={<ServiceTypePage />} />
    <Route path="/Setup/Customerdivision" element={<CustomerDivisionPage />} />
    <Route path="/dev/BudgetPage" element={<BudgetPage />} />
    <Route path="/dev/HotelSalesAttach" element={<HotelSalesAttachPage/>}/>
    <Route path="/dev/SupplierInvoiceAttachPage" element={<SupplierInvoiceAttachPage/>}/>
    <Route path="/Administration/CompanyPage" element={<CompanyPage />} />
    <Route path="/Administration/Branch" element={<BranchPage />} />
    <Route path="/Administration/Year" element={<YearPage />} />
    <Route path="/Administration/Document" element={<DocumentPage />} />
    <Route path="/Security/UserLogin" element={<UserLoginPage />} />
    <Route path="/Security/UserPermissionMenu" element={<UserPermissionMenuPage />} />
    <Route path="/Security/UserPermissionBranch" element={<UserPermissionBranchPage />} />
    <Route path="/Security/UserAudit" element={<UserAuditPage />} />
    <Route path="/Security/UserTransactionAudit" element={<UserTransactionAuditPage />} />
    <Route path="/Setting/SetDefaultBranch" element={<SetDefaultBranchPage />} />
    <Route path="/Settings/SetDocumentNo" element={<SetDocumentNoPage />} />
    <Route path="/Setting/SetActivePeriod" element={<SetActivePeriodPage />} />
    <Route path="/Setting/SetDrAgeingPeriod" element={<SetReceivableAgeingPeriodPage />} />
    <Route path="/Setting/ChangeLoginYear" element={<ChangeLoginYearPage />} />
    <Route path="/Settings/SetChartOfAccount" element={<SetChartOfAccountPage />} />
    <Route path="/Settings/SetPostingAccount" element={<SetPostingAccountPage />} />
    <Route path="/Settings/SetBranchInfo" element={<SetBranchInfoPage />} />
    <Route path="/Settings/SetCompanyInfo" element={<SetCompanyInfoPage />} />
    <Route path="/Finance/Setup/ChartOfAccountList" element={<COAListPage />} />
    <Route path="/Finance/Setup/CustomerPage" element={<CustomerListPage />} />
    <Route path="/Finance/Setup/Add/Customer" element={<CustomerPage />} />
    <Route path="/Finance/Setup/CustomerDivision" element={<FinanceCustomerDivisionPage />} />
    <Route path="/Finance/Setup/CustomerSupplierCountry" element={<CustomerSupplierCountryPage />} />
    <Route path="/dev/BudgetCopy" element={<BudgetCopyPage/>}/>
    <Route path="/dev/StaffPage" element={<StaffPage/>}/>
    <Route path="/dev/IataPage" element={<IataPage/>}/>
    <Route path="/dev/SetIataPage" element={<SetIataPage/>}/>
    <Route path="/dev/SetIataOfficeIdPage" element={<SetIataOfficeIdPage/>}/>
  </Routes>
);

export default AppRoutes;
