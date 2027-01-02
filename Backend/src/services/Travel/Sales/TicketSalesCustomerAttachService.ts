// services/Travel/Sales/TicketSalesCustomerAttachService.ts
// Ticket Sales - Customer Attach: the files attached to a ticket (the old tblTicketSalesCAttach, with a line number): MANY files and
// their notes for each ticket, one row for each file in dbo.tblticketsalescattach, through dbo.sp_pageticketsalescattach.
//
// The popup only collects the files; they are saved WITH the ticket (save / modify, one transaction), loaded with it and deleted
// with it, as in the old form. A saved line is deleted at once by the x of the popup (deleteCustomerAttachLineWith).
//
// The checking of the uploaded files (any type, the size limits) is COMMON: utils/fileUpload.ts.
// The keys are the element ids of the popup: txtLineNo, txtFileName, imgFile, txtNote, txtRowState (state name = element id =
// payload key = response key).
import type { PoolClient } from "pg";
import pool from "../../../DB/db";
import { checkUploadTotal, decodeUpload, getMime, UploadError } from "../../../utils/fileUpload";

type Db = Pick<PoolClient, "query">;

// the ticket the files belong to
export type AttachKey = {
  PstrCoID: string;
  PstrYear: string;
  lkpBranch: string;
  lkpTktType: string;
  txtTktSLNo: string;
  txtSlNo: number; // the Sl. No. of the ticket (fslno); the line of a file is flineno
};

// a line of the popup as the page sends it with the ticket (only the lines that were added / changed)
export type CustomerAttachRow = {
  txtLineNo: number; // the line; 0 = a new line without a number: the service gives the next free one
  txtFileName: string; // File Name
  imgFile: Buffer | null; // the file; null = no new file (a saved line keeps its file)
  txtNote: string | null; // Note
  txtRowState: "added" | "modified";
};

// a line of the list the page gets (no file content: the file is read when it is viewed)
export type CustomerAttachInfo = {
  txtLineNo: number;
  txtFileName: string;
  txtNote: string | null;
};

export const FILE_NAME_MAX = 100;
export const NOTE_MAX = 40;
const SLNO_MAX = 32000; // smallint

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const toSlNo = (value: unknown): number => {
  if (value === undefined || value === null || value === "" || value === 0) return 0;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > SLNO_MAX) throw new UploadError("Line is not valid");
  return parsed;
};

// The `customerAttachRows` of a request, checked. Not a list = the popup was not used: null (nothing changes). Rows that did not
// change are not sent.
export const cleanCustomerAttachRows = (raw: unknown): CustomerAttachRow[] | null => {
  if (!Array.isArray(raw)) return null;

  let total = 0;
  const rows: CustomerAttachRow[] = [];

  for (const item of raw) {
    const r = (item ?? {}) as Record<string, unknown>;
    const state = r.txtRowState;
    if (state !== "added" && state !== "modified") continue;

    const txtFileName = text(r.txtFileName);
    const txtNote = text(r.txtNote);
    if (txtFileName === "") throw new UploadError("Please attach a file");
    if (txtFileName.length > FILE_NAME_MAX) throw new UploadError(`File Name can be ${FILE_NAME_MAX} characters at most`);
    if (txtNote.length > NOTE_MAX) throw new UploadError(`Note can be ${NOTE_MAX} characters at most`);

    const imgFile = decodeUpload(r.imgFile);
    total += imgFile?.length ?? 0;

    rows.push({ txtLineNo: toSlNo(r.txtLineNo), txtFileName, imgFile, txtNote: txtNote === "" ? null : txtNote, txtRowState: state });
  }

  checkUploadTotal(total);
  return rows;
};

const callCAttachSp = async (
  db: Db,
  mode: "G" | "S" | "M" | "D1" | "D",
  key: AttachKey,
  p: {
    txtLineNo?: number | null;
    txtFileName?: string | null;
    imgFile?: Buffer | null;
    txtNote?: string | null;
    PstrUserID?: string | null;
    dtpServerDate?: string | null;
    cursorName?: string;
  } = {},
): Promise<void> => {
  await db.query(
    `CALL dbo.sp_pageticketsalescattach(
       p_strmode       => $1::varchar,
       p_pstrcoid      => $2::varchar,
       p_pstryear      => $3::varchar,
       p_lkpbranch     => $4::varchar,
       p_lkptkttype    => $5::varchar,
       p_txttktslno    => $6::varchar,
       p_txtlineno => $7::smallint,
       p_txtfilename   => $8::varchar,
       p_imgfile       => $9::bytea,
       p_txtnote       => $10::varchar,
       p_pstruserid    => $11::varchar,
       p_dtpserverdate => $12::timestamp,
       p_result_cursor => $13::refcursor,
       p_txtslno       => $14::smallint
     )`,
    [
      mode,
      key.PstrCoID,
      key.PstrYear,
      key.lkpBranch,
      key.lkpTktType,
      key.txtTktSLNo,
      p.txtLineNo ?? null,
      p.txtFileName ?? null,
      p.imgFile ?? null,
      p.txtNote ?? null,
      p.PstrUserID ?? null,
      p.dtpServerDate ?? null,
      p.cursorName ?? "ticketsalescattach_cursor",
      key.txtSlNo,
    ],
  );
};

// Save / modify: the lines that changed, in the transaction of the ticket. An added line is a new row (a line number it has
// already, or the next free one); a modified line is its row changed (no new file = the file stays).
export const saveCustomerAttachRowsWith = async (
  db: Db,
  key: AttachKey,
  rows: CustomerAttachRow[] | null,
  PstrUserID: string,
  dtpServerDate: string | null,
): Promise<void> => {
  if (!rows || rows.length === 0) return;

  // the next free line for a row that has none
  const used = await db.query(
    `SELECT COALESCE(MAX(flineno), 0) AS max
       FROM dbo.tblticketsalescattach
      WHERE fcoid = $1 AND fyear = $2 AND fbrid = $3 AND ftickettypeid = $4 AND fticketslno = $5 AND fslno = $6`,
    [key.PstrCoID, key.PstrYear, key.lkpBranch, key.lkpTktType, key.txtTktSLNo, key.txtSlNo],
  );
  let nextSlNo = Number(used.rows[0]?.max ?? 0) + 1;
  for (const row of rows) {
    if (row.txtRowState === "added" && row.txtLineNo >= nextSlNo) nextSlNo = row.txtLineNo + 1;
  }

  for (const row of rows) {
    if (row.txtRowState === "modified") {
      if (row.txtLineNo < 1) throw new UploadError("Line is not valid");
      await callCAttachSp(db, "M", key, { ...row, PstrUserID, dtpServerDate });
      continue;
    }

    await callCAttachSp(db, "S", key, {
      ...row,
      txtLineNo: row.txtLineNo > 0 ? row.txtLineNo : nextSlNo++,
      PstrUserID,
      dtpServerDate,
    });
  }
};

// Delete ONE line of the ticket at once (the x of the popup). Returns the file name of the line, null = there was no such line.
export const deleteCustomerAttachLineWith = async (db: Db, key: AttachKey, txtLineNo: number): Promise<string | null> => {
  const found = await db.query(
    `SELECT ffilename FROM dbo.tblticketsalescattach
      WHERE fcoid = $1 AND fyear = $2 AND fbrid = $3 AND ftickettypeid = $4 AND fticketslno = $5 AND fslno = $6 AND flineno = $7`,
    [key.PstrCoID, key.PstrYear, key.lkpBranch, key.lkpTktType, key.txtTktSLNo, key.txtSlNo, txtLineNo],
  );
  if (found.rows.length === 0) return null;

  await callCAttachSp(db, "D1", key, { txtLineNo });
  return String(found.rows[0].ffilename ?? "");
};

// Delete: all the files of the ticket (when the last Sl. No. of the ticket is deleted).
export const deleteCustomerAttachWith = async (db: Db, key: AttachKey): Promise<void> => {
  await callCAttachSp(db, "D", key);
};

// The files of the ticket (no file content). Needs a transaction (a cursor).
export const fetchCustomerAttachListWith = async (db: Db, key: AttachKey): Promise<CustomerAttachInfo[]> => {
  const cursorName = `cur_ticketsalescattach_${Math.random().toString(36).slice(2, 10)}`;
  await callCAttachSp(db, "G", key, { cursorName });
  const result = await db.query(`FETCH ALL FROM "${cursorName}"`);

  return result.rows.map((r) => ({
    txtLineNo: Number(r.flineno),
    txtFileName: r.ffilename ?? "",
    txtNote: r.fnote ?? null,
  }));
};

// One file, to view / download it.
export const getCustomerAttachFile = async (
  key: AttachKey,
  txtLineNo: number,
): Promise<{ bytes: Buffer; mime: string; name: string } | null> => {
  const result = await pool.query(
    `SELECT ffile, ffilename
       FROM dbo.tblticketsalescattach
      WHERE fcoid = $1 AND fyear = $2 AND fbrid = $3 AND ftickettypeid = $4 AND fticketslno = $5 AND fslno = $6 AND flineno = $7`,
    [key.PstrCoID, key.PstrYear, key.lkpBranch, key.lkpTktType, key.txtTktSLNo, key.txtSlNo, txtLineNo],
  );
  const row = result.rows[0];
  if (!row || !row.ffile) return null;

  const name = String(row.ffilename ?? "file");
  return { bytes: row.ffile as Buffer, mime: getMime(name.includes(".") ? name.slice(name.lastIndexOf(".") + 1) : ""), name };
};
