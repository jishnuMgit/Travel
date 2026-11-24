/* =========================================================
   RESPONSE KEYS

   The database columns (fbrid, fbrname, ...) never leave the
   backend. Each controller maps a row to the form field names
   the pages use (lkpBranch, txtBrName, ...) right before it
   answers - so state name = form id = payload key = response key.

   mapKeys keeps only the columns listed in the map (a whitelist)
   and renames them; columns not listed are dropped.
   (the same file as the STOCK project: Travel gets the keys of its screens)
========================================================= */

type Row = Record<string, unknown>;
type KeyMap = Record<string, string>;

export const mapKeys = (row: Row, keys: KeyMap): Row =>
  Object.fromEntries(
    Object.entries(keys).map(([column, field]) => [field, row[column]]),
  );

export const mapRows = (rows: Row[], keys: KeyMap): Row[] =>
  rows.map((row) => mapKeys(row, keys));

/* ---------- shared ---------- */

export const branchListKeys: KeyMap = {
  fbrid: "lkpBranch",
  fbrname: "txtBranchName",
};

export const moduleListKeys: KeyMap = {
  fmoduleid: "lkpModule",
  fmodulename: "txtModuleName",
};

/* ---------- Administration / Branch ---------- */

export const administrationBranchHeaderKeys: KeyMap = {
  fconame: "txtCompany",
};

export const administrationBranchGridKeys: KeyMap = {
  fbrid: "txtBrID",
  fbrname: "txtBrName",
  fpositionno: "txtPositionNo",
};

/* ---------- Administration / Year ---------- */

export const administrationYearGridKeys: KeyMap = {
  fbrid: "lkpBranch",
  fyear: "txtYear",
};

/* ---------- Administration / Document ---------- */

export const administrationDocumentGridKeys: KeyMap = {
  fdoctype: "txtDocType",
  fdocname: "txtDocName",
  ftobepost: "chkToBePost",
  fpositionno: "txtPositionNo",
};

/* ---------- Security / User Login ---------- */

export const userTypeListKeys: KeyMap = {
  fpid: "lkpUserType",
  fpname: "txtUserTypeName",
};

export const userStatusListKeys: KeyMap = {
  fpid: "lkpUserStatus",
  fpname: "txtUserStatusName",
};

/* ---------- Security / User Audit ---------- */

export const userAuditUserListKeys: KeyMap = {
  fuserid: "lkpUserID",
};

export const userAuditActionListKeys: KeyMap = {
  fpid: "lkpAction",
  fpname: "txtActionName",
};

export const userAuditGridKeys: KeyMap = {
  fyear: "txtYear",
  fbrid: "txtBranchID",
  fbrname: "txtBranchName",
  fdoctype: "txtDocType",
  fdocno: "txtDocNo",
  fscreenname: "txtScreenName",
  faction: "txtAction",
  fnote: "txtAuditNote",
  fuserid: "txtUserID",
  fuserdate: "txtAuditDate",
};

/* ---------- Settings / SetDocumentNo ---------- */

export const yearListKeys: KeyMap = { fyear: "lkpYear" };

export const documentListKeys: KeyMap = {
  fdoctype: "lkpDocument",
  fdocname: "txtDocumentName",
};

export const documentNoGridKeys: KeyMap = {
  fdoctype: "lkpDocument",
  fdocnoprefix: "txtDocPrefix",
  fstartseqno: "txtStartSeqNo",
  fstrictserialseqno: "chkStrictSerial",
  fseqnoincrementmode: "lkpMode",
  fseqnoresetmode: "lkpResetNo",
  fprintaftersave: "chkPrintAfterSave",
};

/* ---------- Settings / SetDefaultBranch ---------- */

export const defaultBranchUserListKeys: KeyMap = {
  fuserid: "txtUserID",
};

export const defaultBranchGridKeys: KeyMap = {
  fuserid: "txtUserID",
  fdefbrid: "lkpDefaultBranch",
};
