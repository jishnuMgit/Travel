import React, { useEffect, useRef, useState } from "react";
import { MdVisibility } from "react-icons/md";
import Header from "../../common/Header";
import { GRID_CELL_FOCUS_CLASS } from "../../../hooks/useGridCellFocus";
import { useConfirmModal } from "../../../hooks/useConfirmModal";
import { useMessageModal } from "../../../hooks/useMessageModal";
import { deleteConfirm } from "../../../hooks/deleteMessage";
import { base64ToBlob, checkUploadFile, checkUploadTotal, base64ByteSize, fileToBase64 } from "../../../utils/fileUpload";
import { popupLinesOf, type SupplierAttachEntry, type PopupLine } from "./supplierAttach";

/* Ticket Sales - Supplier Attach (the old supplier attach form of the ticket sales): MANY files for a ticket, each with its Note.
   Attach (the clip) picks the file of a line (any type, 10 MB at the most), View opens it, the x at the end of the Note takes the
   line away ("Do you want to delete Line n?": a saved line is deleted from the database at once). The grid always ends with an empty
   line: attaching a file in it makes the next line. Save keeps the files on the screen; they are saved with the ticket. Clear puts
   back what the screen had when the popup was opened. Save also writes the files to the database when the ticket is saved already. Esc or the X of the title closes it and keeps what was entered.
   The element ids are the names of the state and of the payload: txtFileName, imgFile, txtNote (the form is frmTicketSalesSAttach). */

export const FILE_NAME_MAX = 100;
export const NOTE_MAX = 40;
export const INV_TYPE_MAX = 5;
const MIN_ROWS = 6; // the grid is as tall as the old one even when it has few lines

type SupplierAttachModalProps = {
  open: boolean;
  /** what the screen keeps now */
  entries: SupplierAttachEntry[];
  /** Save (and the close of the popup): the screen keeps these lines; `saved` = the Save button was used (the screen writes them to the
      database when the ticket is saved already). false (an error was shown) keeps the popup open. */
  onSave: (lines: PopupLine[], saved: boolean) => boolean | void | Promise<boolean | void>;
  /** Yes of "Do you want to delete Line n?": the screen deletes a saved line from the database; an error (thrown) keeps the line */
  onRemoveLine: (txtAttachSlNo: number) => void | Promise<void>;
  /** View of a saved line: read from the server */
  loadFile: (txtAttachSlNo: number) => Promise<Blob>;
  onClose: () => void;
  /** after "Ticket Sales - Supplier Attach :" in the heading: "supplier name - Ticket Type Ticket No." */
  subTitle?: string;
};

const th = "h-[34px] border border-[#BFE8D0] bg-[#EEFBF4] px-2 text-left font-normal text-[#405066]";
const td = `h-[34px] border border-[#BFE8D0] p-0 ${GRID_CELL_FOCUS_CLASS}`;
const buttonClass =
  "h-[40px] min-w-[90px] cursor-pointer rounded border border-[#9db8d4] bg-gradient-to-r from-white to-[#e7eef5] px-3 text-[14px] text-green-700 hover:brightness-95";

const sameLines = (a: PopupLine[], b: PopupLine[]) =>
  a.length === b.length &&
  a.every(
    (line, i) =>
      line.txtAttachSlNo === b[i].txtAttachSlNo &&
      line.txtFileName === b[i].txtFileName &&
      line.txtInvType === b[i].txtInvType &&
      line.txtNote === b[i].txtNote &&
      line.imgFile === b[i].imgFile,
  );

const SupplierAttachModal: React.FC<SupplierAttachModalProps> = ({ open, entries, onSave, onRemoveLine, loadFile, onClose, subTitle }) => {
  const [lines, setLines] = useState<PopupLine[]>([]);
  const [activeRow, setActiveRow] = useState(0); // the line the cursor is on: the ▶ marker of the row
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pickIndexRef = useRef(0); // the row the picked file is for
  const keyRef = useRef(1000);
  const { confirm, dialog } = useConfirmModal();
  const { notify, dialog: messageDialog } = useMessageModal("Ticket Sales");
  const confirmingRef = useRef(false); // the confirm window is open: Esc is for it, not for this popup

  // what the popup shows when it opens: what the screen has
  useEffect(() => {
    if (open) {
      setLines(popupLinesOf(entries));
      setActiveRow(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the popup opens
  }, [open]);

  // the latest lines, for Esc / the X of the title (the listener is added once while the popup is open)
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  // closing keeps what was entered (as the Sales Conjunction popup keeps its rows): only when something changed
  const closeAndKeep = () => {
    const now = linesRef.current.filter((line) => line.txtFileName.trim() !== "");
    if (!sameLines(now, popupLinesOf(entriesRef.current))) onSave(now, false);
    onClose();
  };
  const closeRef = useRef(closeAndKeep);
  closeRef.current = closeAndKeep;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !confirmingRef.current) {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  // the next free line number: the highest line of the popup + 1 (also counts the lines the ticket has)
  const nextSlNo = () => lines.reduce((max, line) => Math.max(max, line.txtAttachSlNo), 0) + 1;

  const openPicker = (index: number) => {
    pickIndexRef.current = index;
    fileInputRef.current?.click();
  };

  // the file the user picked for a row: the size is checked here (and again by the server), the file is kept as base64
  const handlePick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be picked again
    if (!file) return;

    const sizeProblem = checkUploadFile(file);
    if (sizeProblem) return notify.error(sizeProblem);
    if (file.name.length > FILE_NAME_MAX) return notify.error(`File Name can be ${FILE_NAME_MAX} characters at most`);

    let imgFile: string;
    try {
      imgFile = await fileToBase64(file);
    } catch (err) {
      return notify.error(err instanceof Error ? err.message : "Unable to read the file.");
    }

    // all the files of one save together: the same limit as the server
    const index = pickIndexRef.current;
    const others = lines.reduce((sum, line, i) => sum + (i === index ? 0 : base64ByteSize(line.imgFile)), 0);
    const totalProblem = checkUploadTotal(others + file.size);
    if (totalProblem) return notify.error(totalProblem);

    setLines((previous) => {
      if (index < previous.length) {
        // a file for a line that is there: replaces its file
        return previous.map((line, i) => (i === index ? { ...line, txtFileName: file.name, imgFile } : line));
      }
      // a file in the empty last line: a new line
      keyRef.current += 1;
      const slNo = previous.reduce((max, line) => Math.max(max, line.txtAttachSlNo), 0) + 1;
      return [...previous, { key: keyRef.current, txtAttachSlNo: slNo, txtFileName: file.name, imgFile, txtInvType: "", txtNote: "", fromDb: false }];
    });
  };

  // the Inv. Type or the Note of a line
  const setText = (index: number, field: "txtInvType" | "txtNote", value: string) => {
    if (index < lines.length) {
      setLines((previous) => previous.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
      return;
    }
    // typed in the empty last line: it becomes a line with no file yet (Save asks for the file)
    keyRef.current += 1;
    setLines((previous) => [
      ...previous,
      { key: keyRef.current, txtAttachSlNo: nextSlNo(), txtFileName: "", imgFile: null, txtInvType: field === "txtInvType" ? value : "", txtNote: field === "txtNote" ? value : "", fromDb: false },
    ]);
  };

  // View: a file just attached is in the page; a saved file is read from the server
  const handleView = async (line: PopupLine) => {
    if (line.txtFileName.trim() === "") return;
    try {
      const blob = line.imgFile ? base64ToBlob(line.imgFile, line.txtFileName) : await loadFile(line.txtAttachSlNo);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Unable to open the file.");
    }
  };

  const handleSave = async () => {
    // a line with an Inv. Type or a Note and no file
    const missing = lines.findIndex((line) => line.txtFileName.trim() === "" && (line.txtNote.trim() !== "" || line.txtInvType.trim() !== ""));
    if (missing >= 0) {
      notify.error(`Please attach a file for Line ${missing + 1}`);
      return;
    }
    const ok = await onSave(lines.filter((line) => line.txtFileName.trim() !== ""), true);
    if (ok !== false) onClose();
  };

  // Clear: back to what the screen has
  const handleClear = () => setLines(popupLinesOf(entries));

  // the x at the end of a line: asks "Do you want to delete Line n?", then the line is taken out (the lines below move up)
  const removeLine = async (index: number) => {
    const line = lines[index];
    confirmingRef.current = true;
    const yes = await confirm(deleteConfirm(`Do you want to Delete Line ${index + 1}?`, "Ticket Sales - Supplier Attach"));
    setTimeout(() => { confirmingRef.current = false; }, 0);
    if (!yes) return;

    try {
      if (line.fromDb) await onRemoveLine(line.txtAttachSlNo);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Unable to delete the line.");
      return;
    }
    setLines((previous) => previous.filter((_, i) => i !== index));
  };

  // the lines, then one empty line to attach the next file
  const shown: (PopupLine | null)[] = [...lines, null];
  const blanks = Math.max(0, MIN_ROWS - shown.length);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Ticket Sales - Supplier Attach"
        className="max-h-[95vh] w-full max-w-[900px] overflow-auto border border-slate-400 bg-white text-[12px] text-slate-800 shadow-xl"
      >
        <Header Name={subTitle ? `Ticket Sales - Supplier Attach : ${subTitle}` : "Ticket Sales - Supplier Attach"} onClose={closeAndKeep} />

        {/* the form of the popup (the old frmTicketSalesSAttach): Enter in a box = the Save button; nothing is posted to a page, the
            files go to the server with the ticket */}
        <form
          id="frmTicketSalesSAttach"
          name="frmTicketSalesSAttach"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void handleSave();
          }}
          className="p-4"
        >
          <input id="imgFile" ref={fileInputRef} type="file" className="hidden" onChange={(event) => void handlePick(event)} />
          <div className="max-h-[60vh] overflow-auto border border-[#BFE8D0]">
            <table id="grdSupplierAttach" className="w-full table-fixed border-collapse text-[13px] text-[#24364d]">
              <colgroup>
                <col className="w-[22px]" />
                <col className="w-[50px]" />
                <col />
                <col className="w-[64px]" />
                <col className="w-[64px]" />
                <col className="w-[84px]" />
                <col className="w-[28%]" />
              </colgroup>
              <thead className="sticky top-0 z-10">
                <tr>
                  <th className={th} />
                  <th className={`${th} text-center`}>Line</th>
                  <th className={th}>File Name</th>
                  <th className={`${th} text-center`} />
                  <th className={`${th} text-center`}>View</th>
                  <th className={th}>Inv. Type</th>
                  <th className={th}>Note</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((line, index) => (
                  /* onFocus bubbles: any box or button of the line makes it the current line (the ▶ marker moves to it) */
                  <tr key={line ? line.key : "new"} onFocus={() => setActiveRow(index)} onClick={() => setActiveRow(index)}>
                    <td className="h-[34px] border border-[#BFE8D0] bg-[#fafbfc] text-center text-[8px] text-[#405066]">
                      {index === Math.min(activeRow, lines.length) ? "▶" : ""}
                    </td>
                    <td className="h-[34px] border border-[#BFE8D0] bg-[#fafbfc] text-center text-[#405066]">{index + 1}</td>
                    <td className={td}>
                      <input
                        id={`txtFileName-${index}`}
                        aria-label="File Name"
                        value={line?.txtFileName ?? ""}
                        readOnly
                        onClick={() => openPicker(index)}
                        title={line?.txtFileName ?? ""}
                        className="h-full w-full cursor-pointer truncate bg-transparent px-2 text-[13px] outline-none"
                      />
                    </td>
                    <td className={`${td} text-center`}>
                      <button
                        type="button"
                        id={`btnAttach-${index}`}
                        title="Attach a file"
                        aria-label="Attach a file"
                        autoFocus={index === 0}
                        onClick={() => openPicker(index)}
                        className="inline-flex h-full w-full cursor-pointer items-center justify-center text-[#0f9d58] hover:bg-[#f2faf5]"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                        </svg>
                      </button>
                    </td>
                    <td className={`${td} text-center`}>
                      {line && line.txtFileName.trim() !== "" && (
                        <div className="flex h-full items-center justify-center">
                          <button
                            type="button"
                            id={`btnView-${index}`}
                            title="View"
                            aria-label={`View Line ${index + 1}`}
                            onClick={() => void handleView(line)}
                            className="inline-flex h-6.5 w-7.5 cursor-pointer items-center justify-center rounded text-blue-500 hover:bg-blue-50"
                          >
                            {/* the eye of the View button: the same icon as the Service Charge Policy attach popup (no square until hover) */}
                            <MdVisibility size={17} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className={td}>
                      <input
                        id={`txtInvType-${index}`}
                        aria-label="Inv. Type"
                        value={line?.txtInvType ?? ""}
                        maxLength={INV_TYPE_MAX}
                        onChange={(event) => setText(index, "txtInvType", event.target.value)}
                        className="h-full w-full bg-transparent px-2 text-[13px] outline-none"
                      />
                    </td>
                    <td className={td}>
                      <div className="flex h-full items-center">
                        <input
                          id={`txtNote-${index}`}
                          aria-label="Note"
                          value={line?.txtNote ?? ""}
                          maxLength={NOTE_MAX}
                          onChange={(event) => setText(index, "txtNote", event.target.value)}
                          className="h-full min-w-0 flex-1 bg-transparent px-2 text-[13px] outline-none"
                        />
                        {/* the x of the line: at the end of the Note, for a line that has something in it */}
                        {line && (
                          <button
                            type="button"
                            title={`Delete Line ${index + 1}`}
                            aria-label={`Delete Line ${index + 1}`}
                            tabIndex={-1}
                            onClick={() => void removeLine(index)}
                            className="mr-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[14px] leading-none text-gray-600 hover:bg-red-50 hover:text-red-600"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {Array.from({ length: blanks }).map((_, index) => (
                  <tr key={`blank-${index}`}>
                    <td className="h-[34px] border border-[#BFE8D0] bg-[#fafbfc]" />
                    <td className="h-[34px] border border-[#BFE8D0] bg-[#fafbfc] text-center text-[#405066]">{shown.length + index + 1}</td>
                    <td className="h-[34px] border border-[#BFE8D0]" />
                    <td className="h-[34px] border border-[#BFE8D0]" />
                    <td className="h-[34px] border border-[#BFE8D0]" />
                    <td className="h-[34px] border border-[#BFE8D0]" />
                    <td className="h-[34px] border border-[#BFE8D0]" />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-center gap-3">
            <button type="submit" id="btnSave" className={buttonClass}>
              <u>S</u>ave
            </button>
            <button type="button" id="btnClear" onClick={handleClear} className={buttonClass}>
              Clear
            </button>
          </div>
        </form>
      </section>
      {dialog}
      {messageDialog}
    </div>
  );
};

export default SupplierAttachModal;
