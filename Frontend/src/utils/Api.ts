export type AirlineRecord = {
  fcoid?: string;
  fairlineno: string;
  fairlinename: string;
  fairlinecode: string | null;
  fcuserid?: string | null;
  fcuserdate?: string | null;
  fmuserid?: string | null;
  fmuserdate?: string | null;
  fvatoncommission: boolean | null;
};

export type AirlinePayload = {
  StrAirlineNo: string;
  StrAirlineName: string;
  StrAirlineCode: string | null;
  ChkVatOnCommission: boolean;
  PstrUserID?: string | null;
  dtpUserDate?: string | null;
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api").replace(/\/$/, "");

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || `Request failed (${response.status})`);
  }

  return body as T;
}

const encode = (value: string) => encodeURIComponent(value);

export const getAirlines = (PstrCoID: string) =>
  request<AirlineRecord[]>(`/airlines/${encode(PstrCoID)}`);

export type BudgetComboResponse = {
  Year: never[];
  success: boolean;
  message?: string;
  DefaultBrID: string | null;
  Branches: { fbrid: string; fbrname: string | null }[];
  Types: { fpid: string; fpname: string | null }[];
  AccountsByID: {
    faccountid: string;
    faccountname: string | null;
  }[];
  AccountsByName: {
    faccountid: string;
    faccountname: string | null;
  }[];
};

export const getBudgetFillCombos = (PstrCoID: string) =>
  request<BudgetComboResponse>(`/budget/FillCombos/${encode(PstrCoID)}`);

export type BudgetRecord = Record<string, unknown>;

export type BudgetMutationRow = {
  fSlNo: number;
  fGAccountID: string;
  fMonthAmt1: number;
  fMonthAmt2: number;
  fMonthAmt3: number;
  fMonthAmt4: number;
  fMonthAmt5: number;
  fMonthAmt6: number;
  fMonthAmt7: number;
  fMonthAmt8: number;
  fMonthAmt9: number;
  fMonthAmt10: number;
  fMonthAmt11: number;
  fMonthAmt12: number;
  fTotAmt: number;
  fNote: string;
};

export const getBudgetRows = (
  PstrCoID: string,
  IntYear: number,
  StrBrID: string,
  StrType: string,
) =>
  request<BudgetRecord[]>(
    `/budget/GetDataTL/${encode(PstrCoID)}/${encode(String(IntYear))}/${encode(StrBrID)}/${encode(StrType)}`,
  );

export type BudgetCopyPayload = {
  p_pstrcoid: string;
  p_pstryear: string;
  p_strbrid: string;
  p_strbudgetheadtype: string;
  p_strcopytoyear: string;
  p_strcopytobrid: string;
  p_strcopytotype: string;
  p_pstruserid?: string | null;
  overwrite?: boolean;
};

export const copyBudget = (payload: BudgetCopyPayload) =>
  request<{
    success: boolean;
    requiresOverwrite?: boolean;
    message?: string;
  }>("/budget/Copy", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const applyBudgetChanges = (payload: {
  PstrCoID: string;
  PstrUserID: string;
  IntYear: number;
  StrBrID: string;
  StrBudgetHeadType: string;
  Inserted: BudgetMutationRow[];
  Updated: (BudgetMutationRow & { OriginalSlNo: number })[];
  Deleted: { OriginalSlNo: number }[];
}) =>
  request<{ success: boolean; message: string }>("/budget/Apply", {
    method: "POST",
    body: JSON.stringify(payload),
  });

type BudgetKeyArgs = {
  PstrCoID: string;
  IntYear: number;
  StrBrID: string;
  StrType: string;
  
};

const keyPath = (k: BudgetKeyArgs) =>
  [k.PstrCoID, k.IntYear, k.StrBrID, k.StrType]
    .map(encodeURIComponent)
    .join("/");

/** mode S – insert one row */
export const saveBudgetRow = (
  key: Omit<BudgetKeyArgs, "StrType"> & {
    StrBudgetHeadType: string;
  },
  Row: BudgetMutationRow
) =>
  request<{ success: boolean; message?: string }>("/budget/SaveBudget", {
    method: "POST",
    body: JSON.stringify({ ...key, Row }),
  });

/** mode M1 – update one row */
export const updateBudgetRow = (
  key: BudgetKeyArgs,
  originalSlNo: number,
  row: BudgetMutationRow
) =>
  request<{ success: boolean; message?: string }>(
    `/budget/UpdateBudget/${keyPath(key)}/${originalSlNo}`,
    {
      method: "PUT",
      body: JSON.stringify(row),
    }
  );

/** mode D1 – delete one row */
export const deleteBudgetRow = (
  key: BudgetKeyArgs,
  originalSlNo: number
) =>
  request<{ success: boolean; message?: string }>(
    `/budget/DeleteBudget/${keyPath(key)}/${originalSlNo}`,
    {
      method: "DELETE",
    }
  );

/** mode D – delete all rows */
export const deleteAllBudget = (key: BudgetKeyArgs) =>
  request<{ success: boolean; message?: string }>(
    `/budget/ApplyD/${keyPath(key)}`,
    {
      method: "DELETE",
    }
  );

export type TktTypeRecord = {
  ftickettypeid: string;
  ftickttypename: string | null;
};

/* Save a new ticket (tblticketsales + tblticketsalesb). */
// The payload keys are the element ids of the screen (lkp / txt / dtp / Pstr).
export type TicketLinePayload = {
  lkpLineCustomer: string | null;
  lkpLineDivision: string;
  txtLineBType: string;
  txtLineFare: number;
  txtLineTax: number;
  txtLineCDAmt: number;
  txtLineSChg: number;
  txtLineVATAmt: number;
  txtLineSChgV: number;
  txtLineInvAmt: number;
  txtLineVATPer: number;
  txtLineHCharge: number;
  txtLineHSCVATAmt: number;
  txtLineMF: number;
  txtLineMFWOVAT: number;
  txtLineMFVATAmt: number;
  txtLineSChgType: string;
  txtLineSChgPer: number;
};

export type TicketDetailPayload = {
  txtRef1: string;
  txtRef2: string;
  txtRef3: string;
  txtRef4: string;
  txtKbAmt: number;
  lkpKbAccount: string | null;
  txtInvNote: string;
  txtNote: string;
};

/* A line of the Customer Attach popup of a ticket (MANY files for each ticket, saved with the ticket). The keys are the element ids of
   the popup: state name = element id = payload key = response key. */
export type TicketCustomerAttachRowPayload = {
  txtSlNo: number; // the line (0 = a new line: the server gives the next free one)
  txtFileName: string; // File Name
  imgFile: string | null; // the file as base64; null = the saved file stays as it is
  txtNote: string | null; // Note
  txtRowState: "added" | "modified";
};

/* A file of the ticket as the load gives it (no content: View reads it). */
export type TicketCustomerAttach = {
  txtSlNo: number;
  txtFileName: string;
  txtNote: string | null;
};

/* A line of the Supplier Attach popup of a ticket (MANY files for each ticket, each with its Inv. Type and Note, saved with the ticket). */
export type TicketSupplierAttachRowPayload = {
  txtSlNo: number; // the line (0 = a new line: the server gives the next free one)
  txtFileName: string; // File Name
  imgFile: string | null; // the file as base64; null = the saved file stays as it is
  txtInvType: string | null; // Inv. Type
  txtNote: string | null; // Note
  txtRowState: "added" | "modified";
};

/* A supplier file of the ticket as the load gives it (no content: View reads it). */
export type TicketSupplierAttach = {
  txtSlNo: number;
  txtFileName: string;
  txtInvType: string | null;
  txtNote: string | null;
};

export type SaveTicketPayload = TicketDetailPayload & {
  PstrCoID: string;
  PstrYear: string;
  PstrUserID: string; // the logged-in user, stored by the login
  dtpServerDate?: string; // the server date the page got from /datetime/server-date: the time written on the rows (checked by the backend)
  lines: TicketLinePayload[];
  /** the lines of the Customer Attach popup that were added / changed (left out when the popup was not used) */
  customerAttachRows?: TicketCustomerAttachRowPayload[];
  /** the lines of the Supplier Attach popup that were added / changed (left out when the popup was not used) */
  supplierAttachRows?: TicketSupplierAttachRowPayload[];
  [elementId: string]: unknown;
};

export const saveTicketSales = (payload: SaveTicketPayload) =>
  request<{ success: boolean; message: string }>("/ticket-sales", {
    method: "POST",
    body: JSON.stringify(payload),
  });

/* Modify a saved ticket: the same payload as the save. */
export const modifyTicketSales = (payload: SaveTicketPayload) =>
  request<{ success: boolean; message: string }>("/ticket-sales", {
    method: "PUT",
    body: JSON.stringify(payload),
  });

// ?lkpBranch=JD&txtSuffix=2 (only what is given)
const ticketQuery = (p: { lkpBranch?: string | null; txtSuffix?: string | number | null; dtpServerDate?: string | null }) => {
  const parts: string[] = [];
  if (p.lkpBranch) parts.push(`lkpBranch=${encode(p.lkpBranch)}`);
  if (p.txtSuffix !== undefined && p.txtSuffix !== null && String(p.txtSuffix).trim() !== "") parts.push(`txtSuffix=${encode(String(p.txtSuffix).trim())}`);
  if (p.dtpServerDate) parts.push(`dtpServerDate=${encode(p.dtpServerDate)}`);
  return parts.length > 0 ? `?${parts.join("&")}` : "";
};

/* Delete a saved ticket and its customer line. */
export const deleteTicketSales = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpTktType: string;
  txtTktSLNo: string;
  lkpBranch?: string | null;
  txtSuffix?: string | number | null; // the Sl. No. to delete (a Ticket No. has a row for each Sl. No.)
  dtpServerDate?: string | null; // the server date the page got (the time of the user audit)
}) =>
  request<{ success: boolean; message: string }>(
    `/ticket-sales/ticket/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}${ticketQuery(p)}`,
    { method: "DELETE" },
  );

/* A saved ticket as the server gives it: the keys are the element ids of the form (the same as when it is saved);
   dates are "DD-MM-YYYY", Void / CNJ are "Yes" / "No", amounts are numbers. */
export type LoadedTicketLine = {
  lkpLineCustomer: string;
  lkpLineDivision: string;
  txtLineBType: string;
  txtLineFare: number;
  txtLineTax: number;
  txtLineSChg: number;
  txtLineVATAmt: number;
  txtLineSChgV: number;
  txtLineInvAmt: number;
  txtLineVATPer: number;
  txtLineHCharge: number;
  txtLineHSCVATAmt: number;
  txtLineMF: number;
  txtLineMFWOVAT: number;
  txtLineMFVATAmt: number;
  txtLineSChgType: string;
  txtLineSChgPer: number;
  txtLineCDAmt: number;
};

export type LoadedTicket = {
  PstrCoID: string;
  PstrYear: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number;
  lkpAirlineNo: string;
  lkpBranch: string;
  lkpIATA: string;
  dtpRepDate: string;
  dtpIssueDate: string;
  dtpTravelDate: string;
  dtpCheckOut: string;
  txtPNRNo: string;
  lkpDI: string;
  lkpSupplier: string;
  lkpPaySupplierID: string;
  txtPaxName: string;
  lkpStaffID: string;
  txtBookingGDSLogin: string;
  lkpPaxType: string;
  txtPaxNameId: string;
  lkpVoid: string;
  lkpService: string;
  txtSalesGDSLogin: string;
  txtMobile: string;
  txtEmail: string;
  lkpTrip: string;
  txtTourCode: string;
  txtRoute: string;
  txtClass: string;
  txtDestination: string;
  lkpCNJ: string;
  lkpGDS: string;
  lkpCCType: string;
  txtCarrierCode: string;
  txtFareBasis: string;
  lkpMerchant: string;
  lkpFOP: string;
  txtGFare: number;
  txtSupFee: number;
  txtFeeVat: number;
  txtFopCash: number;
  txtSFare: number;
  lkpALCom: string;
  txtALCom: number;
  txtSupCom: number;
  txtFopCc: number;
  txtTax: number;
  txtALComAmt: number;
  txtALCVat: number;
  txtFopEp: number;
  txtK7: number;
  txtSupplierAmt: number;
  txtKbAmt: number;
  lkpKbAccount: string;
  txtInvNote: string;
  txtNote: string;
  txtRef1: string;
  txtRef2: string;
  txtRef3: string;
  txtRef4: string;
  lines: LoadedTicketLine[];
  // the Sales Conjunction popup (CNJ. = Yes): the conjunction ticket of the ticket, one row at most
  cnjRows: { txtCnjTktSlNo: string; txtCnjRoute: string; txtCnjCarrier: string; txtCnjClass: string }[];
  // the files of the Customer Attach popup
  customerAttachments: TicketCustomerAttach[];
  // the files of the Supplier Attach popup
  supplierAttachments: TicketSupplierAttach[];
};

export const getTicketSales = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpTktType: string;
  txtTktSLNo: string;
  lkpBranch?: string | null;
  txtSuffix?: string | number | null; // the Sl. No. to show: empty = the first one saved
}) =>
  request<{ success: boolean; ticket: LoadedTicket }>(
    `/ticket-sales/ticket/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}${ticketQuery(p)}`,
  );

/* The Sl. Nos saved for a Ticket No. and the next free one (1 when it is not saved yet). */
export const getTicketSalesSlNos = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpTktType: string;
  txtTktSLNo: string;
}) =>
  request<{ success: boolean; slNos: number[]; next: number }>(
    `/ticket-sales/ticket/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/sl-nos`,
  );

export type ComTypeRecord = {
  fpid: string;
  fpname: string | null;
};

export const getTicketSalesComTypes = () =>
  request<ComTypeRecord[]>("/ticket-sales/com-types");

export type PaxTypeRecord = {
  fpid: string;
  fpname: string | null;
};

export const getTicketSalesPaxTypes = () =>
  request<PaxTypeRecord[]>("/ticket-sales/pax-types");

export type DiRecord = {
  fpid: string;
  fpname: string | null;
};

export const getTicketSalesDi = () => request<DiRecord[]>("/ticket-sales/di");

export type MerchantRecord = {
  fpid: string;
  fpname: string | null;
};

export const getTicketSalesMerchants = () =>
  request<MerchantRecord[]>("/ticket-sales/merchants");

export type TicketSalesVat = {
  txtSCVATPer: number;
  txtCommVATPer: number;
  chkVATOnCommission: boolean;
};

export const getTicketSalesVat = (
  PstrCoID: string,
  params: { lkpDI: string; dtpRepDate: string; lkpAirlineNo: string },
) =>
  request<TicketSalesVat>(
    `/ticket-sales/vat/${encode(PstrCoID)}?${new URLSearchParams(params).toString()}`,
  );

export type FopRecord = {
  ffop: string;
  ffopname: string | null;
};

export const getTicketSalesFop = (PstrCoID: string) =>
  request<FopRecord[]>(`/ticket-sales/fop/${encode(PstrCoID)}`);

export type GdsRecord = {
  fgdsid: string;
  fgdsname: string | null;
};

export const getTicketSalesGds = (PstrCoID: string) =>
  request<GdsRecord[]>(`/ticket-sales/gds/${encode(PstrCoID)}`);

export type ServiceTypeRecord = {
  fservicetypeid: string;
  fservicetypename: string | null;
};

export const getTicketSalesServiceTypes = (PstrCoID: string) =>
  request<ServiceTypeRecord[]>(`/ticket-sales/service-types/${encode(PstrCoID)}`);

export type CustomerRecord = {
  fcsaccountid: string;
  fcsaccountname: string | null;
  fbussinesstype?: string | null; // the business type of the customer (B.Type of the grid)
  fisservicechargepolicy?: boolean; // the customer has a service charge policy
  fkbaccountid?: string | null; // the KB account of the customer (tblaccountcs.fkbaccountid): the KB. Account of the ticket
  fkbaccountname?: string | null; // its name (tblaccount)
  frefno1?: boolean; // the References of the customer (Customer screen: tblaccountcs.frefno1 - frefno4): ticked = the Ref. box of a ticket of this customer must be filled
  frefno2?: boolean;
  frefno3?: boolean;
  frefno4?: boolean;
};

export type ServiceChargePolicyRecord = {
  fcustomerid: string;
  fservicetypeid: string;
  fmf: string | null;
  fd_servicechargetype: string | null;
  fd_servicechargeper: string | null;
  fd_minservicechargeamt: string | null;
  fd_servicechargeamt: string | null;
  fi_servicechargetype: string | null;
  fi_servicechargeper: string | null;
  fi_minservicechargeamt: string | null;
  fi_servicechargeamt: string | null;
};

export const getTicketSalesServiceChargePolicies = (PstrCoID: string) =>
  request<ServiceChargePolicyRecord[]>(
    `/ticket-sales/service-charge-policies/${encode(PstrCoID)}`,
  );

export type CustomerDivisionRecord = {
  fcustomerid?: string;
  fdivid: string;
  fdivname: string | null;
  fdivname_ar?: string | null;
};

export type CustomerDivisionSaveRow = {
  StrDivID: string;
  StrDivName: string;
  StrDivNameAr: string;
};

export type CustomerDivisionCustomerLookups = {
  SortByName: CustomerRecord[];
  SortByID: CustomerRecord[];
};

export const getCustomerDivisionCustomers = (PstrCoID: string) =>
  request<CustomerDivisionCustomerLookups>(
    `/customer-division/customers/${encode(PstrCoID)}`,
  );

export const getCustomerDivisionRows = (
  PstrCoID: string,
  StrCustomerID: string,
) =>
  request<CustomerDivisionRecord[]>(
    `/customer-division/${encode(PstrCoID)}/${encode(StrCustomerID)}`,
  );

export const saveCustomerDivisionRows = (payload: {
  PstrCoID: string;
  StrCustomerID: string;
  Rows: CustomerDivisionSaveRow[];
}) =>
  request<{ success: boolean; message: string }>(
    "/customer-division/save",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

export const createCustomerDivision = (payload: {
  PstrCoID: string;
  StrCustomerID: string;
  Row: CustomerDivisionSaveRow;
}) =>
  request<{ success: boolean; message: string }>("/customer-division/row", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateCustomerDivision = (
  PstrCoID: string,
  StrCustomerID: string,
  StrDivID: string,
  row: CustomerDivisionSaveRow,
) =>
  request<{ success: boolean; message: string }>(
    `/customer-division/row/${encode(PstrCoID)}/${encode(StrCustomerID)}/${encode(StrDivID)}`,
    {
      method: "PUT",
      body: JSON.stringify(row),
    },
  );

export const deleteCustomerDivision = (
  PstrCoID: string,
  StrCustomerID: string,
  StrDivID: string,
  PstrYear:string
) =>
  request<{ success: boolean; message: string }>(
    `/customer-division/row/${encode(PstrCoID)}/${encode(StrCustomerID)}/${encode(StrDivID)}`,
    { method: "DELETE",
      body:JSON.stringify({PstrYear})
     },
  );

export const getTicketSalesCustomers = (PstrCoID: string) =>
  request<CustomerRecord[]>(`/ticket-sales/customers/${encode(PstrCoID)}`);

export const getTicketSalesCustomerDivisions = (
  PstrCoID: string,
  CustomerID: string,
) =>
  request<CustomerDivisionRecord[]>(
    `/ticket-sales/customer-divisions/${encode(PstrCoID)}/${encode(CustomerID)}`,
  );

export type SupplierRecord = {
  fcsaccountid: string;
  fcsaccountname: string | null;
};

export const getTicketSalesSuppliers = (PstrCoID: string) =>
  request<SupplierRecord[]>(`/ticket-sales/suppliers/${encode(PstrCoID)}`);

export type StaffRecord = {
  fstaffid: string;
  fstaffname: string | null;
};

export const getTicketSalesStaffs = (PstrCoID: string) =>
  request<StaffRecord[]>(`/ticket-sales/staffs/${encode(PstrCoID)}`);

export type IataRecord = {
  fiatacode: string;
  fiataname: string | null;
  fbspurchase_csaccountid?: string | null; // the BSP account of the IATA: the supplier of a BSP ticket
};

export const getTicketSalesIatas = (PstrCoID: string) =>
  request<IataRecord[]>(`/ticket-sales/iatas/${encode(PstrCoID)}`);

export type BranchRecord = {
  fbrid: string;
  fbrname: string | null;
};

export const getTicketSalesBranches = (PstrCoID: string) =>
  request<BranchRecord[]>(`/ticket-sales/branches/${encode(PstrCoID)}`);

export const getTicketSalesTktTypes = (PstrCoID: string) =>
  request<TktTypeRecord[]>(`/ticket-sales/tkt-types/${encode(PstrCoID)}`);

export const getTicketSalesAirlines = (PstrCoID: string) =>
  request<AirlineRecord[]>(`/ticket-sales/airlines/${encode(PstrCoID)}`);

export const getAirline = (PstrCoID: string, StrAirlineNo: string) =>
  request<AirlineRecord>(`/airlines/${encode(PstrCoID)}/${encode(StrAirlineNo)}`);

export const createAirline = (PstrCoID: string, payload: AirlinePayload) =>
  request<AirlineRecord>("/airlines", {
    method: "POST",
    body: JSON.stringify({ PstrCoID, ...payload }),
  });

export const updateAirline = (
  PstrCoID: string,
  oldStrAirlineNo: string,
  payload: AirlinePayload,
) =>
  request<AirlineRecord>(`/airlines/${encode(PstrCoID)}/${encode(oldStrAirlineNo)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteAirline = (PstrCoID : string, StrAirlineNo: string,PstrYear: string,PstrUserID:String) =>
  request<{ message: string }>(
    `/airlines/${encode(PstrCoID )}/${encode(StrAirlineNo)}/${encode(PstrYear)}`,
    { method: "DELETE", 
      body: JSON.stringify({ PstrUserID }),
    },
  );


/* One file of the Customer Attach popup of a saved ticket (to view it). */
export const getTicketCustomerAttachFile = async (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number; // the Sl. No. of the ticket
  txtSlNo: number;
}): Promise<Blob> => {
  const response = await fetch(
    `${API_BASE_URL}/ticket-sales/customer-attach/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpBranch)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${p.txtSuffix}/${p.txtSlNo}`,
    { credentials: "include", cache: "no-store" },
  );
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || `Request failed (${response.status})`);
  }
  return response.blob();
};

/* The Save of the Customer Attach popup of a ticket that is already saved: the lines (added / changed) go to the database at once. */
export const saveTicketCustomerAttach = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number; // the Sl. No. of the ticket
  customerAttachRows: TicketCustomerAttachRowPayload[];
  dtpServerDate?: string | null; // the server date the page got (the time of the rows and of the user audit)
}) =>
  request<{ success: boolean; message: string }>(
    `/ticket-sales/customer-attach/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpBranch)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${p.txtSuffix}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerAttachRows: p.customerAttachRows, dtpServerDate: p.dtpServerDate ?? undefined }),
    },
  );

/* Delete ONE line of the Customer Attach popup of a saved ticket at once (the x of the popup). */
export const deleteTicketCustomerAttachLine = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number; // the Sl. No. of the ticket
  txtSlNo: number;
  dtpServerDate?: string | null; // the server date the page got (the time of the user audit)
}) =>
  request<{ success: boolean; message: string }>(
    `/ticket-sales/customer-attach/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpBranch)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${p.txtSuffix}/${p.txtSlNo}${p.dtpServerDate ? `?dtpServerDate=${encode(p.dtpServerDate)}` : ""}`,
    { method: "DELETE" },
  );

/* One file of the Supplier Attach popup of a saved ticket (to view it). */
export const getTicketSupplierAttachFile = async (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number; // the Sl. No. of the ticket
  txtSlNo: number;
}): Promise<Blob> => {
  const response = await fetch(
    `${API_BASE_URL}/ticket-sales/supplier-attach/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpBranch)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${p.txtSuffix}/${p.txtSlNo}`,
    { credentials: "include", cache: "no-store" },
  );
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || `Request failed (${response.status})`);
  }
  return response.blob();
};

/* The Save of the Supplier Attach popup of a ticket that is already saved: the lines (added / changed) go to the database at once. */
export const saveTicketSupplierAttach = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number; // the Sl. No. of the ticket
  supplierAttachRows: TicketSupplierAttachRowPayload[];
  dtpServerDate?: string | null; // the server date the page got (the time of the rows and of the user audit)
}) =>
  request<{ success: boolean; message: string }>(
    `/ticket-sales/supplier-attach/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpBranch)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${p.txtSuffix}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ supplierAttachRows: p.supplierAttachRows, dtpServerDate: p.dtpServerDate ?? undefined }),
    },
  );

/* Delete ONE line of the Supplier Attach popup of a saved ticket at once (the x of the popup). */
export const deleteTicketSupplierAttachLine = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSuffix: number; // the Sl. No. of the ticket
  txtSlNo: number;
  dtpServerDate?: string | null; // the server date the page got (the time of the user audit)
}) =>
  request<{ success: boolean; message: string }>(
    `/ticket-sales/supplier-attach/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpBranch)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${p.txtSuffix}/${p.txtSlNo}${p.dtpServerDate ? `?dtpServerDate=${encode(p.dtpServerDate)}` : ""}`,
    { method: "DELETE" },
  );

/* Delete ONE line of the Sales Conjunction popup of a saved ticket at once (the x of the popup). */
export const deleteTicketCnjRow = (p: {
  PstrCoID: string;
  PstrYear: string;
  lkpTktType: string;
  txtTktSLNo: string;
  lkpBranch?: string | null;
  txtSuffix?: string | number | null;
  txtCnjTktSlNo: string;
  dtpServerDate?: string | null; // the server date the page got (the time of the user audit)
}) =>
  request<{ success: boolean; message: string; deleted: boolean }>(
    `/ticket-sales/cnj/${encode(p.PstrCoID)}/${encode(p.PstrYear)}/${encode(p.lkpTktType)}/${encode(p.txtTktSLNo)}/${encode(p.txtCnjTktSlNo)}${ticketQuery(p)}`,
    { method: "DELETE" },
  );


  