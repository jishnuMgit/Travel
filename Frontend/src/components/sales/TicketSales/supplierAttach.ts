/* =====================================================================
   Ticket Sales - Supplier Attach: the files of the ticket kept by the screen (MANY files, each with its Note).
   The popup (SupplierAttachModal) only collects the files; they are sent WITH the ticket when it is saved / modified, as in the old
   form. Until then the screen keeps them here. The keys are the element ids of the popup (state name = element id = payload key).
     fromDb = true   a file of the saved ticket (its content stays on the server; View reads it)
     fromDb = false  a file that was just attached (its content, base64, is kept until the ticket is saved)
     changed         a saved file whose File Name / Note / file was changed (it is sent again with the ticket)
   ===================================================================== */
import type { TicketSupplierAttach, TicketSupplierAttachRowPayload } from "../../../utils/Api";

export type SupplierAttachEntry = {
  txtAttachSlNo: number; // the line (a new line gets the next free number in the popup)
  txtFileName: string; // File Name
  imgFile: string | null; // base64 of a file that was just attached; null for a saved file
  txtInvType: string; // Inv. Type
  txtNote: string; // Note
  fromDb: boolean;
  changed: boolean;
};

// the files of a loaded ticket
export const entriesFromLoaded = (items: TicketSupplierAttach[] | undefined): SupplierAttachEntry[] =>
  (items ?? []).map((item) => ({
    txtAttachSlNo: item.txtAttachSlNo,
    txtFileName: item.txtFileName,
    imgFile: null,
    txtInvType: item.txtInvType ?? "",
    txtNote: item.txtNote ?? "",
    fromDb: true,
    changed: false,
  }));

// a line of the popup (the popup works on its own copy of the lines and gives them back when it is saved / closed)
export type PopupLine = {
  key: number;
  txtAttachSlNo: number;
  txtFileName: string;
  imgFile: string | null;
  txtInvType: string;
  txtNote: string;
  fromDb: boolean;
};

export const popupLinesOf = (entries: SupplierAttachEntry[]): PopupLine[] =>
  entries.map((entry, index) => ({
    key: index + 1,
    txtAttachSlNo: entry.txtAttachSlNo,
    txtFileName: entry.txtFileName,
    imgFile: entry.imgFile,
    txtInvType: entry.txtInvType,
    txtNote: entry.txtNote,
    fromDb: entry.fromDb,
  }));

// the popup gave its lines back: a line that changed against what the screen had is marked (a saved line that changed is sent again)
export const entriesFromPopup = (previous: SupplierAttachEntry[], lines: PopupLine[]): SupplierAttachEntry[] =>
  lines
    .filter((line) => line.txtFileName.trim() !== "")
    .map((line) => {
      const was = line.fromDb ? previous.find((entry) => entry.txtAttachSlNo === line.txtAttachSlNo) : undefined;
      const changed = line.fromDb
        ? !was || was.changed || was.txtFileName !== line.txtFileName || was.txtInvType !== line.txtInvType || was.txtNote !== line.txtNote || line.imgFile !== null
        : false;
      return {
        txtAttachSlNo: line.txtAttachSlNo,
        txtFileName: line.txtFileName.trim(),
        imgFile: line.imgFile,
        txtInvType: line.txtInvType.trim(),
        txtNote: line.txtNote.trim(),
        fromDb: line.fromDb,
        changed,
      };
    });

// what is sent with the ticket: the added lines and the saved lines that were changed
export const attachPayload = (entries: SupplierAttachEntry[]): TicketSupplierAttachRowPayload[] => {
  const rows: TicketSupplierAttachRowPayload[] = [];

  for (const entry of entries) {
    if (entry.fromDb && !entry.changed) continue;
    rows.push({
      txtAttachSlNo: entry.txtAttachSlNo,
      txtFileName: entry.txtFileName,
      imgFile: entry.imgFile, // null for a saved line whose file was not changed: the file stays
      txtInvType: entry.txtInvType === "" ? null : entry.txtInvType,
      txtNote: entry.txtNote === "" ? null : entry.txtNote,
      txtRowState: entry.fromDb ? "modified" : "added",
    });
  }

  return rows;
};

// after the ticket is saved: every file is a saved file now (the content stays on the server)
export const entriesAfterSave = (entries: SupplierAttachEntry[]): SupplierAttachEntry[] =>
  entries.map((entry) => ({ ...entry, imgFile: null, fromDb: true, changed: false }));
