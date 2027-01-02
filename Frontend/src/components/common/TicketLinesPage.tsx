import React, { useEffect, useRef, useState } from "react";
import Select, {
  components,
  type MenuListProps,
} from "react-select";
import { useMessageModal } from "../../hooks/useMessageModal";
import { useAltShortcuts } from "../../hooks/useAltShortcuts";
import { useConfirmModal } from "../../hooks/useConfirmModal";
import { GRID_CELL_FOCUS_CLASS } from "../../hooks/useGridCellFocus";
import selectComponents from "./selectComponents";
import { validateTicketLines } from "../sales/TicketSales/ticketSalesValidation";
import TicketLinesFields from "./TicketLinesFields";
import { fieldSelectProps } from "./Combo";
import {
  calcLineAmounts,
  calcPolicyCharge,
  calcLineFromInvAmt,
  calcProfitAmt,
  round2,
  type TicketLinesContext,
} from "./ticketLinesCalc";
import {
  getTicketSalesCustomerDivisions,
  getTicketSalesCustomers,
  getTicketSalesServiceChargePolicies,
  type CustomerDivisionRecord,
  type CustomerRecord,
  type LoadedTicket,
  type ServiceChargePolicyRecord,
  type TicketDetailPayload,
  type TicketLinePayload,
} from "../../utils/Api";

/* =====================================================================
   FILE MAP
   1. Types, constants and sample options
   2. Shared building blocks
   3. Parts   : TicketLinesGrid (customer grid + totals),
                TicketLinesFields (Ref. 1-4, Post No., KB., notes),
                TicketLinesActions (button bar)
   4. TicketLinesPage : owns the state and renders the parts in one place
   ===================================================================== */

/* The MF column and its total box of the grid are hidden. MF is still worked out from the customer's policy, added to
   Inv. Amt. and saved (fmf, fmfwovat, fmfvatamt); set this to true to show the column again. */
const SHOW_MF_COLUMN = false;

/* ---------------------------------------------------------------------
   1. TYPES, CONSTANTS AND SAMPLE OPTIONS
   --------------------------------------------------------------------- */
/* Options of the customer and division lists: the cell shows `label`; the list
   shows `first | second` (`first` defaults to `label`). */
type PairOption = {
  value: string;
  label: string;
  second: string;
  first?: string;
};

/* Column widths of a list. A column with no width fills the rest. The widths
   are CSS variables that the grid sets on the list when it opens: the width of
   the grid cells the list should line up with. */
type Columns = { first?: string; second?: string };
const customerIdColumns: Columns = { first: "var(--first-col, 100px)" };
// the ID column is the width of the Division cell + CUSTOMER_LIST_EXTRA, so the heading "Customer ID" is not cut; the list is
// that much wider too, so the Customer Name column still ends exactly where the Customer Name cell ends
const CUSTOMER_LIST_EXTRA = 24;
// the first column is fixed too: exactly the width of the Customer Name cell (--first-col), so the Customer ID column
// starts where the Customer Name cell ends
// (the ID column takes the rest of the list, which is the Division cell + CUSTOMER_LIST_EXTRA wide, so nothing sticks out
// and there is no sideways scrollbar)
const customerNameColumns: Columns = {
  first: "var(--first-col, 100px)",
};
const divisionColumns: Columns = { first: "var(--first-col, 84px)" };

const columnStyle = (width?: string) =>
  width === undefined ? undefined : { width };
const columnClass = (width?: string) =>
  width === undefined ? "min-w-0 flex-1" : "shrink-0";

/* Heading row on top of a list, same columns as the rows. */
const makePairMenuList = (
  firstHeader: string,
  secondHeader: string,
  columns: Columns,
) => {
  const PairMenuList = (props: MenuListProps<PairOption, false>) => (
    <components.MenuList {...props}>
      <div className="sticky top-0 z-10 flex w-full items-stretch border-b border-[#b8c4d0] bg-[#f3f5f7] font-semibold text-[#344054]">
        <span
          style={columnStyle(columns.first)}
          className={`${columnClass(columns.first)} truncate border-r border-[#b8c4d0] px-[6px] py-[4px] text-[12px]`}
        >
          {firstHeader}
        </span>
        <span
          style={columnStyle(columns.second)}
          className={`${columnClass(columns.second)} truncate px-[8px] py-[4px] text-[12px]`}
        >
          {secondHeader}
        </span>
      </div>
      {props.children}
    </components.MenuList>
  );
  return PairMenuList;
};

const CustomerIdMenuList = makePairMenuList("Customer ID", "Customer Name", customerIdColumns);
const CustomerNameMenuList = makePairMenuList("Customer Name", "Customer ID", customerNameColumns);
const DivisionMenuList = makePairMenuList("ID", "Name", divisionColumns);

/* A row of a list: two columns with a divider. */
const pairOptionLabel =
  (columns: Columns) =>
  (option: PairOption, { context }: { context: "menu" | "value" }) =>
    context === "menu" ? (
      <div className="flex w-full items-stretch">
        <span
          style={columnStyle(columns.first)}
          className={`${columnClass(columns.first)} truncate border-r border-[#b8c4d0] px-[6px] py-[4px]`}
        >
          {option.first ?? option.label}
        </span>
        <span
          style={columnStyle(columns.second)}
          className={`${columnClass(columns.second)} truncate px-[8px] py-[4px]`}
        >
          {option.second}
        </span>
      </div>
    ) : (
      option.label
    );

type MoneyField = "txtLineFare" | "txtLineTax" | "txtLineCDAmt" | "txtLineSChg" | "txtLineSChgV" | "txtLineInvAmt";

type LineRow = {
  key: number;
  lkpLineCustomer: string | null;
  lkpLineDivision: string;
   txtLineBType: string;
  txtLineFare: string;
  txtLineTax: string;
  txtLineCDAmt: string;
  txtLineSChg: string;
  txtLineSChgV: string;
  txtLineInvAmt: string;
  txtInvNo: string; // read-only
  // worked out by the calculations (when the form gives the grid its context)
  txtLineVATAmt: number;
  txtLineHCharge: number;
  txtLineHSCVATAmt: number;
  txtLineMF: number;
  txtLineMFWOVAT: number;
  txtLineMFVATAmt: number;
  txtLineMFPer: number; // the merchant fee % of the customer's policy
  txtLineSChgType: string; // the service charge type of the policy (A / P)
  txtLineSChgPer: number; // the service charge % of the policy
};

type DetailForm = {
  txtRef1: string;
  txtRef2: string;
  txtRef3: string;
  txtRef4: string;
  txtPostNo: string; // read-only
  txtKbAmt: string;
  lkpKbAccount: string | null;
  txtInvNote: string;
  txtNote: string;
};

type SetDetail = <K extends keyof DetailForm>(
  key: K,
  value: DetailForm[K],
) => void;

type ActionName =
  | "copy"
  | "fix"
  | "save"
  | "search"
  | "delete"
  | "cnj"
  | "printSv"
  | "print"
  // | "attach"
  | "customerAttach"
  | "supplierAttach"
  | "cancel"
  | "close"
  | "cc"
  | "inv"
  | "ci";

const MIN_ROWS = 3;

let keyCounter = 0;
const nextKey = () => ++keyCounter;

const emptyLine = (): LineRow => ({
  key: nextKey(),
  lkpLineCustomer: null,
  lkpLineDivision: "",
  txtLineBType:"",
  txtLineFare: "",
  txtLineTax: "",
  txtLineCDAmt: "",
  txtLineSChg: "",
  txtLineSChgV: "",
  txtLineInvAmt: "",
  txtInvNo: "",
  txtLineVATAmt: 0,
  txtLineHCharge: 0,
  txtLineHSCVATAmt: 0,
  txtLineMF: 0,
  txtLineMFWOVAT: 0,
  txtLineMFVATAmt: 0,
  txtLineMFPer: 0,
  txtLineSChgType: "",
  txtLineSChgPer: 0,
});

const moneyFields: MoneyField[] = [
  "txtLineFare",
  "txtLineTax",
  "txtLineCDAmt",
  "txtLineSChg",
  "txtLineSChgV",
  "txtLineInvAmt",
];

const isEmptyLine = (row: LineRow) =>
  !row.lkpLineCustomer &&
  !row.lkpLineDivision &&
  moneyFields.every((field) => row[field] === "");

/** keeps one empty row at the end and at least MIN_ROWS rows in total */
const padLines = (rows: LineRow[]): LineRow[] => {
  const result = [...rows];
  if (result.length === 0 || !isEmptyLine(result[result.length - 1])) {
    result.push(emptyLine());
  }
  while (result.length < MIN_ROWS) result.push(emptyLine());
  return result;
};

const initialDetail = (): DetailForm => ({
  txtRef1: "",
  txtRef2: "",
  txtRef3: "",
  txtRef4: "",
  txtPostNo: "",
  txtKbAmt: "0",
  lkpKbAccount: null,
  txtInvNote: "",
  txtNote: "",
});

const toNumber = (value: string) => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatMoney = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** VAT Amt. of a line. Fill this from your VAT rules; it is 0 until then. */

/* ---------------------------------------------------------------------
   2. SHARED BUILDING BLOCKS
   --------------------------------------------------------------------- */

/* form-field select (30px) */


/* grid-cell select (borderless, fills the cell) */
const cellSelectProps = {
  ...fieldSelectProps,
  // always open downwards: react-select flips a fixed menu upwards when less than minMenuHeight (140px) is free below the
  // cell, which is the case for the grid at the bottom of the screen; with a small minimum the list opens down and scrolls
  minMenuHeight: 40,
  menuPlacement: "bottom" as const,
  classNames: {
    ...fieldSelectProps.classNames,
    control: ({ isFocused }: { isFocused: boolean }) => `
      !min-h-[26px] !h-[26px] !rounded-none !border-0 !shadow-none !text-[12px]
      !bg-transparent
      ${isFocused ? "!bg-white !ring-1 !ring-inset !ring-[#B7ECD0]" : ""}
    `,
    valueContainer: () => "!h-[26px] !py-0 !px-[8px] !overflow-hidden",
    indicatorsContainer: () => "!h-[26px]",
  },
};

const HiddenDropdownIndicator = () => null;

/** label + control on one line */


/** editable amount for a grid cell: right aligned, 2 decimals after leaving it */
const MoneyCell: React.FC<{
  label: string;
  value: string;
  onFocus: () => void;
  onChange: (value: string) => void;
  /** called when the cell is left after the amount was changed (Inv. Amt.: the line is worked out from it) */
  onCommit?: (value: string) => void;
}> = ({ label, value, onFocus, onChange, onCommit }) => {
  const focusValue = React.useRef("");
  return (
  <input
    aria-label={label}
    inputMode="decimal"
    value={value}
    onFocus={(event) => {
      focusValue.current = value;
      onFocus();
      event.target.select();
    }}
    onChange={(event) => {
      if (/^\d*\.?\d{0,2}$/.test(event.target.value)) onChange(event.target.value);
    }}
    onBlur={() => {
      if (value !== "") onChange(toNumber(value).toFixed(2));
      if (onCommit && value !== "" && toNumber(value) !== toNumber(focusValue.current)) onCommit(toNumber(value).toFixed(2));
    }}
    className="h-6.5 w-full bg-transparent px-2 text-right text-[12px] text-[#24364d] outline-none focus:bg-white"
  />
  );
};

/* ---------------------------------------------------------------------
   3. PARTS
   --------------------------------------------------------------------- */

/* 3a. Customer grid with the totals row ---------------------------------
   Columns: Customer ID, Customer Name, Division, Fare, Tax, CD. Amt.,
   S. Chg., VAT Amt., S. Chg. V., Inv. Amt., Inv. No.                    */
const th =
  "h-[30px] border border-[#B7ECD0] px-2 font-normal bg-[#EEFBF4] text-[#405066]";
const td = "h-[26px] border border-[#B7ECD0] px-2";


const TicketLinesGrid: React.FC<{
  rows: LineRow[];
  /** customers (tblaccountcs, fcs = C) */
  customers: CustomerRecord[];
  /** divisions (tblcustdivision) of each customer, loaded when it is picked */
  divisionsByCustomer: Record<string, CustomerDivisionRecord[]>;
  activeKey: number | null;
  onActivate: (key: number) => void;
  onCustomerChange: (key: number, customerId: string | null) => void;
  onDivisionChange: (key: number, value: string) => void;
  onTypeChange: (key: number, value: string) => void;
  onMoneyChange: (key: number, field: MoneyField, value: string) => void;
  /** a typed Inv. Amt. was left: the other amounts of the line are worked out from it */
  onInvAmtCommit: (key: number, value: string) => void;
  /** true = VAT Amt., S. Chg. V. and Inv. Amt. are worked out (read-only) */
  calculated: boolean;
}> = ({
  rows,
  customers,
  divisionsByCustomer,
  activeKey,
  onActivate,
  onCustomerChange,
  onDivisionChange,
  onTypeChange,
  onMoneyChange,
  onInvAmtCommit,
  calculated,
}) => {
  // Each list is as wide as the grid cells it should cover. The widths are
  // measured when the list opens (cells of a row: 0 marker, 1 Customer ID,
  // 2 Customer Name, 3 Division, 4 B.Type):
  //   ID list       = Customer ID + Customer Name cells
  //   Name list     = Customer Name + Division cells (ID column = Division cell)
  //   Division list = Division + B.Type + Fare cells (ID column = Division cell)
  type ListSize = { width: number; firstCol: number; secondCol: number };
  const startSize: ListSize = { width: 320, firstCol: 100, secondCol: 84 };
  const [idList, setIdList] = useState<ListSize>(startSize);
  const [nameList, setNameList] = useState<ListSize>(startSize);
  const [divisionList, setDivisionList] = useState<ListSize>(startSize);

  const measureList = (
    inputId: string,
    from: number,
    to: number,
    save: (size: ListSize) => void,
    secondColWidth?: number, // fixed ID column; the first column takes the rest
    minWidth?: number, // the list is at least this wide
  ) => {
    const cells = document
      .getElementById(inputId)
      ?.closest("tr")
      ?.querySelectorAll("td");
    if (!cells || !cells[from] || !cells[to]) return;
    const widthOf = (i: number) => cells[i].getBoundingClientRect().width;
    let total = 0;
    for (let i = from; i <= to; i++) total += widthOf(i);
    save({
      width: Math.max(total, minWidth ?? 0),
      firstCol: widthOf(from),
      secondCol: secondColWidth ?? widthOf(to),
    });
  };

  const listMenuStyle = <T extends object>(base: T, size: ListSize) =>
    ({
      ...base,
      width: size.width,
      minWidth: size.width,
      "--first-col": `${size.firstCol}px`,
      "--second-col": `${size.secondCol}px`,
    }) as T;

  // ID list reads "ID | Name"; Name list reads "Name | ID"
  const customerIdOptions: PairOption[] = customers.map((c) => ({
    value: c.fcsaccountid,
    label: c.fcsaccountid,
    second: c.fcsaccountname ?? "",
  }));
  const customerNameOptions: PairOption[] = customers.map((c) => ({
    value: c.fcsaccountid,
    label: c.fcsaccountname ?? c.fcsaccountid,
    second: c.fcsaccountid,
  }));
  const customerNames: Record<string, string> = Object.fromEntries(
    customers.map((c) => [c.fcsaccountid, c.fcsaccountname ?? c.fcsaccountid]),
  );
  // keep the row padding off, so the divider runs the full row height
  const pairClassNames = {
    ...cellSelectProps.classNames,
    // tall enough for the heading + the customers, no scrollbar for a short list
    // no sideways scrollbar: the two columns can be a pixel or two wider than the list (its border)
    menuList: () => "!p-0 !max-h-[260px] !overflow-x-hidden",
    option: ({
      isFocused,
      isSelected,
    }: {
      isFocused: boolean;
      isSelected: boolean;
    }) => `
      !cursor-pointer !p-0 !text-[12px] !text-[#24364d]
      ${isSelected ? "!bg-[#e7f7ed]" : isFocused ? "!bg-[#f2faf5]" : "!bg-white"}
    `,
  };

  const sum = (field: MoneyField) =>
    rows.reduce((total, row) => total + toNumber(row[field]), 0);

  const vatTotal = rows.reduce((total, row) => total + row.txtLineVATAmt, 0);

  const totalBox = (id: string, value: number) => (
    <td
      key={id}
      className="border border-[#B7ECD0] bg-[#eef1f4] p-0.75"
    >
      <input
        id={id}
        readOnly
        tabIndex={-1}
        aria-label={id}
        value={formatMoney(value)}
        className="h-6.5 w-full rounded-[3px] border border-[#cfd7df] bg-white px-2 text-right text-[12px] text-[#24364d] outline-none"
      />
    </td>
  );

  return (
    <div className="h-37.3 overflow-auto border border-[#B7ECD0] bg-white">
      <table className="w-full min-w-240 table-fixed border-collapse text-[12px] text-[#24364d]">
        <colgroup>
          <col className="w-5.5" />
          <col className="w-25" />
          <col className="min-w-60" />
          <col className="w-21" /> {/* Division */}
          <col className="w-16" /> {/* Type */}
          <col className="w-22.5" /> {/* Fare */}
          <col className="w-21" /> {/* Tax */}
          <col className="w-21" /> {/* CD. Amt. */}
          <col className="w-21" /> {/* S. Chg. */}
          <col className="w-19" /> {/* VAT Amt. */}
          <col className="w-19" /> {/* S. Chg. V. */}
          {calculated && SHOW_MF_COLUMN && <col className="w-19" />} {/* MF */}
          <col className="w-20" /> {/* Inv. Amt. */}
          <col className="w-31" /> {/* Inv. No. */}
        </colgroup>

        <thead className="sticky top-0 z-10">
          <tr>
            <th className={th} />
            <th className={`${th} text-left`}>Customer ID</th>
            <th className={`${th} text-left`}>Customer Name</th>
            <th className={`${th} text-left`}>Division</th>
            <th className={`${th} text-left`}>Business</th>
            <th className={`${th} text-right`}>Fare</th>
            <th className={`${th} text-right`}>Tax</th>
            <th className={`${th} text-right`}>CD. Amt.</th>
            <th className={`${th} text-right`}>S. Chg.</th>
            <th className={`${th} text-right`}>VAT Amt.</th>
            <th className={`${th} text-right`}>S. Chg. V.</th>
            {calculated && SHOW_MF_COLUMN && <th className={`${th} text-right`}>MF</th>}
            <th className={`${th} text-right`}>Inv. Amt.</th>
            <th className={`${th} text-left`}>Invoice No.</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => {
            const active = row.key === activeKey;

            const customerValue: PairOption | null = row.lkpLineCustomer
              ? {
                  value: row.lkpLineCustomer,
                  label: row.lkpLineCustomer,
                  second: customerNames[row.lkpLineCustomer] ?? "",
                }
              : null;

            return (
              <tr
                key={row.key}
                onClick={() => onActivate(row.key)}
                className="bg-white"
              >
                {/* Active row indicator */}
                <td className="h-6.5 border border-[#B7ECD0] bg-[#fafbfc] text-center text-[8px] text-[#405066]">
                  {active ? "▶" : ""}
                </td>

                {/* Customer ID: list reads "ID | Name" over ID + Name cells */}
                <td className={`border border-[#B7ECD0] p-0 ${GRID_CELL_FOCUS_CLASS}`}>
                  <Select<PairOption, false>
                    inputId={`lkpLineCustomer-${row.key}`}
                    instanceId={`lkpLineCustomer-${row.key}`}
                    aria-label="Customer ID"
                    options={customerIdOptions}
                    value={customerValue}
                    components={{
                      ...selectComponents,
                      DropdownIndicator: active
                        ? selectComponents.DropdownIndicator
                        : HiddenDropdownIndicator,
                      MenuList: CustomerIdMenuList,
                    }}
                    onFocus={() => onActivate(row.key)}
                    onChange={(option) =>
                      onCustomerChange(row.key, option?.value ?? null)
                    }
                    formatOptionLabel={pairOptionLabel(customerIdColumns)}
                    onMenuOpen={() =>
                      measureList(`lkpLineCustomer-${row.key}`, 1, 2, setIdList)
                    }
                    styles={{
                      menu: (base) => listMenuStyle(base, idList),
                    }}
                    {...cellSelectProps}
                    classNames={pairClassNames}
                  />
                </td>

                {/* Customer Name: list reads "Name | ID" over Name + Division cells */}
                <td className={`border border-[#B7ECD0] p-0 ${GRID_CELL_FOCUS_CLASS}`}>
                  <Select<PairOption, false>
                    inputId={`lkpLineCustomerName-${row.key}`}
                    instanceId={`lkpLineCustomerName-${row.key}`}
                    aria-label="Customer Name"
                    options={customerNameOptions}
                    value={
                      row.lkpLineCustomer
                        ? {
                            value: row.lkpLineCustomer,
                            label: customerNames[row.lkpLineCustomer] ?? row.lkpLineCustomer,
                            second: row.lkpLineCustomer,
                          }
                        : null
                    }
                    components={{
                      ...selectComponents,
                      DropdownIndicator: active
                        ? selectComponents.DropdownIndicator
                        : HiddenDropdownIndicator,
                      MenuList: CustomerNameMenuList,
                    }}
                    onFocus={() => onActivate(row.key)}
                    onChange={(option) =>
                      onCustomerChange(row.key, option?.value ?? null)
                    }
                    formatOptionLabel={pairOptionLabel(customerNameColumns)}
                    onMenuOpen={() =>
                      measureList(
                        `lkpLineCustomerName-${row.key}`,
                        2,
                        3,
                        setNameList,
                      )
                    }
                    styles={{
                      menu: (base) =>
                        listMenuStyle(base, { ...nameList, width: nameList.width + CUSTOMER_LIST_EXTRA }),
                    }}
                    {...cellSelectProps}
                    classNames={pairClassNames}
                  />
                </td>

                {/* Division: list reads "ID | Name" over Division + B.Type + Fare cells */}
                <td className={`border border-[#B7ECD0] p-0 ${GRID_CELL_FOCUS_CLASS}`}>
                  {(() => {
                    const divisionOptions: PairOption[] = (
                      (row.lkpLineCustomer && divisionsByCustomer[row.lkpLineCustomer]) ||
                      []
                    ).map((d) => ({
                      value: d.fdivid,
                      label: d.fdivid,
                      second: d.fdivname ?? "",
                    }));

                    return (
                      <Select<PairOption, false>
                        inputId={`lkpLineDivision-${row.key}`}
                        instanceId={`lkpLineDivision-${row.key}`}
                        aria-label="Division"
                        options={divisionOptions}
                        value={
                          divisionOptions.find((o) => o.value === row.lkpLineDivision) ??
                          null
                        }
                        components={{
                          ...selectComponents,
                          DropdownIndicator: active
                            ? selectComponents.DropdownIndicator
                            : HiddenDropdownIndicator,
                          MenuList: DivisionMenuList,
                        }}
                        onFocus={() => onActivate(row.key)}
                        onChange={(option) =>
                          onDivisionChange(row.key, option?.value ?? "")
                        }
                        isDisabled={!row.lkpLineCustomer}
                        formatOptionLabel={pairOptionLabel(divisionColumns)}
                        onMenuOpen={() =>
                          measureList(
                            `lkpLineDivision-${row.key}`,
                            3,
                            5, // Division, B.Type and Fare cells
                            setDivisionList,
                          )
                        }
                        styles={{
                          menu: (base) => listMenuStyle(base, divisionList),
                        }}
                        {...cellSelectProps}
                        classNames={pairClassNames}
                      />
                    );
                  })()}
                </td>

                {/* Type */}
                <td className={`border border-[#B7ECD0] p-0 ${GRID_CELL_FOCUS_CLASS}`}>
                  <input
                    aria-label="Type"
                    value={row.txtLineBType ?? ""}
                    onFocus={(event) => {
                      onActivate(row.key);
                      event.target.select();
                    }}
                    onChange={(event) =>
                      onTypeChange(row.key, event.target.value)
                    }
                    className="h-6.5 w-full bg-transparent px-2 text-[12px] text-[#24364d] outline-none focus:bg-white"
                  />
                </td>

                {/* Fare, Tax, CD. Amt., S. Chg. */}
                {(["txtLineFare", "txtLineTax", "txtLineCDAmt", "txtLineSChg"] as MoneyField[]).map(
                  (field) => (
                    <td
                      key={field}
                      className={`border border-[#B7ECD0] p-0 ${GRID_CELL_FOCUS_CLASS}`}
                    >
                      <MoneyCell
                        label={field}
                        value={row[field]}
                        onFocus={() => onActivate(row.key)}
                        onChange={(value) =>
                          onMoneyChange(row.key, field, value)
                        }
                      />
                    </td>
                  ),
                )}

                {/* VAT Amt. — read-only */}
                <td className={`${td} bg-[#eef1f4] text-right`}>
                  {isEmptyLine(row) ? "" : formatMoney(row.txtLineVATAmt)}
                </td>

                {/* S. Chg. V. and Inv. Amt. The old "S. Chg. V." column (fAgencyChargeWVAT) is the service charge WITH its
                    VAT (S. Chg. + the VAT of it); the VAT alone (the hidden fSCVATAmt) is what is saved in fscvatamt. */}
                {(["txtLineSChgV", "txtLineInvAmt"] as MoneyField[]).map((field) => (
                  <React.Fragment key={field}>
                    <td
                      className={`border border-[#B7ECD0] p-0 ${GRID_CELL_FOCUS_CLASS}`}
                    >
                      <MoneyCell
                        label={field}
                        value={
                          field === "txtLineSChgV" && calculated
                            ? row.txtLineSChg === "" &&
                              row.txtLineSChgV === ""
                              ? ""
                              : (toNumber(row.txtLineSChg) +
                                  toNumber(row.txtLineSChgV)).toFixed(2)
                            : row[field]
                        }
                        onFocus={() => onActivate(row.key)}
                        onChange={(value) =>
                          onMoneyChange(row.key, field, value)
                        }
                        onCommit={
                          field === "txtLineInvAmt"
                            ? (value) => onInvAmtCommit(row.key, value)
                            : undefined
                        }
                      />
                    </td>
                    {/* MF (the merchant fee of the customer's policy, with its VAT) sits between S. Chg. V. and Inv. Amt. */}
                    {field === "txtLineSChgV" && SHOW_MF_COLUMN && (
                      <td className={`${td} bg-[#eef1f4] text-right`}>
                        {isEmptyLine(row) ? "" : formatMoney(row.txtLineMF)}
                      </td>
                    )}
                  </React.Fragment>
                ))}

                {/* Inv. No. — read-only */}
                <td className={`${td} bg-[#eef1f4]`}>
                  {row.txtInvNo}
                </td>
              </tr>
            );
          })}
        </tbody>

        {/* Totals row — Type has no separate total box */}
        <tfoot className="sticky bottom-0 z-0">
          <tr>
            <td
              colSpan={5}
              className="border border-[#B7ECD0] bg-[#eef1f4]"
            />

            {totalBox("txtTotalFare", sum("txtLineFare"))}
            {totalBox("txtTotalTax", sum("txtLineTax"))}
            {totalBox("txtTotalCdAmt", sum("txtLineCDAmt"))}
            {totalBox("txtTotalSChg", sum("txtLineSChg"))}
            {totalBox("txtTotalVatAmt", vatTotal)}
            {totalBox("txtTotalSChgV", calculated ? sum("txtLineSChg") + sum("txtLineSChgV") : sum("txtLineSChgV"))}
            {calculated && SHOW_MF_COLUMN && totalBox("txtTotalMF", rows.reduce((total, row) => total + row.txtLineMF, 0))}
            {totalBox("txtTotalInvAmt", sum("txtLineInvAmt"))}

            <td className="border border-[#B7ECD0] bg-[#eef1f4]" />
          </tr>
        </tfoot>
      </table>
    </div>
  );
};




/* 3c. Button bar ---------------------------------------------------------
   left: Copy, Fix | middle: Save ... Close | right: CC, INV, CI          */
type ActionButtonProps = {
  id: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  compact?: boolean;
  hotKey?: boolean; // underline the first letter: the Alt+letter shortcut
  shortcut?: string; // the shortcut keys, shown when the mouse is on the button (Ctrl+S)
};

const ActionButton: React.FC<ActionButtonProps> = ({
  id,
  label,
  onClick,
  disabled = false,
  compact = false,
  hotKey = false,
  shortcut,
}) => (
  <button
    id={id}
    type="button"
    title={shortcut ? `${label} (${shortcut})` : undefined}
    onClick={onClick}
    disabled={disabled}
    className={`btn-style min-w-20 disabled:cursor-not-allowed disabled:opacity-50 ${
      compact ? "h-8.5! min-w-20!  px-2! text-[12px]!" : ""
    }`}
  >
    {hotKey ? (
      <>
        <span className="underline">{label.charAt(0)}</span>
        {label.slice(1)}
      </>
    ) : (
      label
    )}
  </button>
);

const TicketLinesActions: React.FC<{
  onAction: (name: ActionName) => void;
  enabled: Record<"copy" | "cnj" | "cc" | "inv" | "ci", boolean>;
  variant: "ticket" | "otherService";
  saveLabel: string;
}> = ({ onAction, enabled, variant, saveLabel }) => {
  if (variant === "otherService") {
    return (
      <div className="flex min-w-0 items-center justify-between gap-1 overflow-x-auto   bg-white px-1 py-1">
        <div className="flex shrink-0 gap-1">
          <ActionButton
            id="btnCopy"
            label="Copy"
            disabled
            compact
            onClick={() => onAction("copy")}
          />
        </div>
        <div className="flex shrink-0 gap-1">
          <ActionButton
            id="btnSave"
            label={saveLabel}
            hotKey
            compact
            onClick={() => onAction("save")}
          />
          <ActionButton
            id="btnSearch"
            label="Search"
            compact
            onClick={() => onAction("search")}
          />
          <ActionButton
            id="btnDelete"
            label="Delete"
            disabled
            compact
            onClick={() => onAction("delete")}
          />
          <ActionButton
            id="btnPrintSV"
            label="Print SV"
            compact
            onClick={() => onAction("printSv")}
          />
          <ActionButton
            id="btnPrint"
            label="Print"
            disabled
            compact
            onClick={() => onAction("print")}
          />
          <ActionButton
            id="btnCancel"
            label="Cancel"
            compact
            onClick={() => onAction("cancel")}
          />
          <ActionButton
            id="btnClose"
            label="Close"
            compact
            onClick={() => onAction("close")}
          />
        </div>
        <div className="flex shrink-0 gap-1">
          <ActionButton
            id="btnCC"
            label="CC"
            disabled
            compact
            onClick={() => onAction("cc")}
          />
          <ActionButton
            id="btnINV"
            label="INV"
            disabled
            compact
            onClick={() => onAction("inv")}
          />
          <ActionButton
            id="btnCI"
            label="CI"
            disabled
            compact
            onClick={() => onAction("ci")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-stretch gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-6 md:gap-y-2">
      <div className="flex flex-wrap gap-2">
        <ActionButton
          id="btnCopy"
          label="Copy"
          disabled={!enabled.copy}
          onClick={() => onAction("copy")}
        />
        {/* <ActionButton id="btnFix" label="Fix" onClick={() => onAction("fix")} /> */}
      </div>

      <div className="flex flex-wrap gap-2">
        <ActionButton id="btnSave" label={saveLabel} hotKey shortcut={saveLabel === "Modify" ? "Alt+M, Ctrl+S" : "Alt+S, Ctrl+S"} onClick={() => onAction("save")} />
        <ActionButton id="btnSearch" label="Search" shortcut="Ctrl+F" onClick={() => onAction("search")} />
        <ActionButton
          id="btnDelete"
          label="Delete"
          hotKey
          shortcut="Alt+D, Ctrl+D"
          onClick={() => onAction("delete")}
        />
        <ActionButton
          id="btnCNJ"
          label="CNJ"
          disabled={!enabled.cnj}
          onClick={() => onAction("cnj")}
        />
        <ActionButton
          id="btnPrint"
          label="Print"
          shortcut="Ctrl+P"
          onClick={() => onAction("print")}
        />
        {/* <ActionButton
          id="btnAttach"
          label="Attach"
          onClick={() => onAction("attach")}
        /> */}
        {/* Clear (it was Cancel): clears the whole screen. There is no Close button on this screen. */}
        <ActionButton
          id="btnClear"
          label="Clear"
          shortcut="Ctrl+K"
          onClick={() => onAction("cancel")}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <ActionButton
          id="btnCC"
          label="CC"
          disabled={!enabled.cc}
          onClick={() => onAction("cc")}
        />
        <ActionButton
          id="btnINV"
          label="INV"
          disabled={!enabled.inv}
          onClick={() => onAction("inv")}
        />
        {/* <ActionButton
          id="btnCI"
          label="CI"
          disabled={!enabled.ci}
          onClick={() => onAction("ci")}
        /> */}
      </div>
    </div>
  );
};

/* --------------------------l -------------------------------------------
   4. MAIN PAGE : owns the state and renders the parts in one place
   --------------------------------------------------------------------- */
type TicketLinesPageProps = {
  /** true = render only the section (to place under the Ticket Sales form) */
  embedded?: boolean;
  actionVariant?: "ticket" | "otherService";
  /** called for Fix, search, Delete, Print, Attach, Copy, CNJ, CC, INV, CI */
  /** extra: the customer name of the first customer line (the Customer Attach popup shows it in its heading) */
  onAction?: (name: ActionName, extra?: { txtCustomerName?: string }) => void;
  /** called by Save with the filled customer lines and the detail fields */
  onSave?: (lines: TicketLinePayload[], detail: TicketDetailPayload) => void;
  /** called by Save before onSave with the lines and the detail fields: false stops the save (the form's rules, the old ValidateMe) */
  onValidate?: (lines: TicketLinePayload[], detail: TicketDetailPayload) => boolean;
  /** the fares panel and header of the form: when given, the lines are worked out as the old form did */
  context?: TicketLinesContext;
  /** the CNJ button is enabled (CNJ. is Yes on the form) */
  cnjEnabled?: boolean;
  attachEnabled?: boolean; // the Cust. Attach / Supp. Attach buttons work (Ticket Sales: only for a saved ticket)
  /** the Delete button deletes the saved ticket (the old form); without it Delete removes the highlighted line */
  onDeleteTicket?: () => void;
  /** a new number clears the grid and the lines' boxes (after a delete) */
  clearVersion?: number;
  /** the text of the Save button: "Modify" while a saved ticket is loaded (the old form did the same) */
  saveLabel?: string;
  /** a saved ticket to show: its customer line, Ref. 1-4, KB. Amt., KB. Account, INV. Note and Note (a new version loads it again) */
  loaded?: { version: number; ticket: LoadedTicket };
  onClose?: () => void;
};

const TicketLinesPage: React.FC<TicketLinesPageProps> = ({
  embedded = false,
  actionVariant = "ticket",
  onAction,
  onSave,
  onValidate,
  saveLabel = "Save",
  onDeleteTicket,
  cnjEnabled = false,
  attachEnabled = true,
  clearVersion,
  context,
  loaded,
  onClose,
}) => {
  const [rows, setRows] = useState<LineRow[]>(() => padLines([]));

  // the confirm dialog of STOCK (Yes / No, Esc, Y / N keys) instead of the browser's own
  const { confirm, dialog } = useConfirmModal();
  const { notify, dialog: messageDialog } = useMessageModal("Ticket Sales"); // a message window, not a toast

  /* Customers (fcs = C) and, per customer, its divisions. The company is
     the one chosen at login. */
  const PstrCoID = localStorage.getItem("PstrCoID") ?? "";
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [divisionsByCustomer, setDivisionsByCustomer] = useState<
    Record<string, CustomerDivisionRecord[]>
  >({});

  useEffect(() => {
    let cancelled = false;

    getTicketSalesCustomers(PstrCoID)
      .then((data) => {
        if (!cancelled) setCustomers(data);
      })
      .catch((err: unknown) => console.error("Failed to load customers:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  /* The service charge policies (tblservicechargepolicy) of the customers. */
  const [policies, setPolicies] = useState<ServiceChargePolicyRecord[]>([]);

  useEffect(() => {
    if (!context) return;
    let cancelled = false;

    getTicketSalesServiceChargePolicies(PstrCoID)
      .then((data) => {
        if (!cancelled) setPolicies(data);
      })
      .catch((err: unknown) =>
        console.error("Failed to load the service charge policies:", err),
      );

    return () => {
      cancelled = true;
    };
  }, []);

  /* A line, worked out as the old form did (VAT Amt., S. Chg. V., CD. Amt. split, MF, Inv. Amt.).
     applyPolicy: the S. Chg. of the customer's policy replaces the typed one (a new customer, a changed
     Fare / Tax, or a changed D/I / service type); typing in S. Chg. keeps what was typed. */
  const recalcRow = (row: LineRow, applyPolicy: boolean): LineRow => {
    if (!context) return row;

    let sChg = toNumber(row.txtLineSChg);
    let { txtLineSChgType: scType, txtLineSChgPer: scPer, txtLineMFPer: mfPer } = row;
    let sChgText = row.txtLineSChg;

    if (applyPolicy) {
      const customer = customers.find((c) => c.fcsaccountid === row.lkpLineCustomer);
      const policy = customer?.fisservicechargepolicy
        ? policies.find(
            (p) =>
              p.fcustomerid === row.lkpLineCustomer &&
              p.fservicetypeid === context.serviceId,
          )
        : undefined;
      const charge = calcPolicyCharge(
        policy,
        context.boxDorI,
        toNumber(row.txtLineFare),
        toNumber(row.txtLineTax),
      );
      scType = charge.type;
      scPer = charge.per;
      mfPer = policy ? toNumber(String(policy.fmf ?? "")) : 0;
      if (charge.amount !== 0) {
        sChg = charge.amount;
        sChgText = charge.amount.toFixed(2);
      }
    }

    let amounts = calcLineAmounts(
      {
        fare: toNumber(row.txtLineFare),
        tax: toNumber(row.txtLineTax),
        cdAmt: toNumber(row.txtLineCDAmt),
        sChg,
        prevVatAmt: row.txtLineVATAmt,
        prevSChgV: toNumber(row.txtLineSChgV),
        mfPer,
      },
      context,
    );

    // a loaded ticket keeps its saved merchant fee (only the amounts are saved, not the %)
    if (!applyPolicy && mfPer === 0 && row.txtLineMF !== 0) {
      const mfWoVat = round2((row.txtLineMF / (100 + context.vatPer)) * 100);
      const mfVat = round2(row.txtLineMF - mfWoVat);
      amounts = {
        ...amounts,
        mf: row.txtLineMF,
        mfWoVat,
        mfVat,
        invAmt: round2(amounts.invAmt - amounts.mfWoVat - amounts.mfVat + mfWoVat + mfVat),
      };
    }

    return {
      ...row,
      txtLineSChg: sChgText,
      txtLineSChgV: amounts.sChgV.toFixed(2),
      txtLineInvAmt: amounts.invAmt.toFixed(2),
      txtLineVATAmt: amounts.vatAmt,
      txtLineHCharge: amounts.hCharge,
      txtLineHSCVATAmt: amounts.hScVat,
      txtLineMF: amounts.mf,
      txtLineMFWOVAT: amounts.mfWoVat,
      txtLineMFVATAmt: amounts.mfVat,
      txtLineMFPer: mfPer,
      txtLineSChgType: scType,
      txtLineSChgPer: scPer,
    };
  };

  /* A typed Inv. Amt. (the old colInvAmt branch): S. Chg., S. Chg. V., VAT Amt., CD. Amt. and MF are worked back out of it;
     the typed Inv. Amt. stays as typed. */
  const applyTypedInvAmt = (key: number, value: string) => {
    if (!context) return;
    setRows((prev) =>
      padLines(
        prev.map((row) => {
          if (row.key !== key) return row;
          const policySChg = row.txtLineSChgType ? toNumber(row.txtLineSChg) : 0;
          const r = calcLineFromInvAmt(
            {
              invAmt: toNumber(value),
              fare: toNumber(row.txtLineFare),
              tax: toNumber(row.txtLineTax),
              hCharge: row.txtLineHCharge,
              hScVat: row.txtLineHSCVATAmt,
              sChgV: toNumber(row.txtLineSChgV),
              vatAmt: row.txtLineVATAmt,
              mf: row.txtLineMF,
              policySChg,
              mfPer: row.txtLineMFPer,
            },
            context,
          );
          return {
            ...row,
            txtLineInvAmt: value,
            txtLineSChg: r.sChg.toFixed(2),
            txtLineSChgV: r.sChgV.toFixed(2),
            txtLineVATAmt: r.vatAmt,
            txtLineCDAmt: r.cdAmt.toFixed(2),
            txtLineHCharge: r.hCharge,
            txtLineHSCVATAmt: r.hScVat,
            txtLineMF: r.mf,
            txtLineMFWOVAT: r.mfWoVat,
            txtLineMFVATAmt: r.mfVat,
          };
        }),
      ),
    );
  };

  const [activeKey, setActiveKey] = useState<number | null>(() => null);
  const [detail, setDetail] = useState<DetailForm>(initialDetail);

  useEffect(() => {
    if (activeKey === null && rows.length > 0) {
      setActiveKey(rows[0].key);
    }
  }, [activeKey, rows]);

  const set: SetDetail = (key, value) =>
    setDetail((prev) => ({ ...prev, [key]: value }));

  /* Buttons that depend on the loaded ticket. Enable them from your own
     rules, for example once a saved ticket is loaded. */
  const enabled = { copy: false, cnj: cnjEnabled, cc: false, inv: false, ci: false };

  /* Profit Amt. is calculated from your pricing rules; 0.00 until then. */
  const filledRows = rows.filter((row) => !isEmptyLine(row));
  const sumRows = (pick: (row: LineRow) => number) =>
    filledRows.reduce((total, row) => total + pick(row), 0);

  /* KB. Account list: the KB account of the customer of the first line (and the one the ticket was saved with, so a loaded
     ticket still shows it). A customer without a KB account has no list and KB. Amt. cannot be typed. */
  const kbCustomer = customers.find((c) => c.fcsaccountid === rows.find((row) => row.lkpLineCustomer)?.lkpLineCustomer);
  const kbAccountOptions: { value: string; label: string }[] = [];
  if (kbCustomer?.fkbaccountid) {
    kbAccountOptions.push({
      value: kbCustomer.fkbaccountid,
      label: kbCustomer.fkbaccountname ?? kbCustomer.fkbaccountid,
    });
  }
  if (detail.lkpKbAccount && !kbAccountOptions.some((o) => o.value === detail.lkpKbAccount)) {
    kbAccountOptions.push({ value: detail.lkpKbAccount, label: detail.lkpKbAccount });
  }

  // the old CalcProfitAmt is worked out only when the grid has a customer line (else it stays 0)
  const profitAmt = context && rows.some((row) => row.lkpLineCustomer)
    ? calcProfitAmt({
        invTotal: sumRows((row) => toNumber(row.txtLineInvAmt)),
        vatTotal: sumRows((row) => row.txtLineVATAmt),
        feeVat: context.feeVat,
        supplierAmt: context.supplierAmt,
        kbAmt: toNumber(detail.txtKbAmt),
        mfVatTotal: sumRows((row) => row.txtLineMFVATAmt),
        hScVatTotal: sumRows((row) => row.txtLineHSCVATAmt),
        k7: context.k7,
      })
    : 0;

  const updateRow = (
    key: number,
    patch: Partial<LineRow>,
    applyPolicy = false,
  ) =>
    setRows((prev) =>
      padLines(
        prev.map((row) =>
          row.key === key ? recalcRow({ ...row, ...patch }, applyPolicy) : row,
        ),
      ),
    );

  /* The fares panel: the first line's Fare = S. Fare + Sup. Fee and its Tax = Tax (the old
     SetRowCellValue(0, ...)). Only when one of them changes, and only once the line has a
     customer: the old grid has no row until a customer is chosen, so nothing was filled before. */
  const panelKey = context ? `${context.sFare}|${context.supFee}|${context.tax}` : "";
  const lastPanelKey = useRef(panelKey);

  /* A saved ticket was loaded: its customer line is shown as it was saved, and it is not worked out again from the
     customer's policy (the old form did not either) until the user changes the fares, the D/I or the service.
     This effect is before the two below on purpose: it runs first and tells them to leave the loaded line alone. */
  const loadedRef = useRef<{ box: string; service: string } | null>(null);

  // the ticket was deleted: the grid and the boxes under it are empty again
  useEffect(() => {
    if (clearVersion === undefined || clearVersion === 0) return;
    setRows(padLines([]));
    setActiveKey(null);
    setDetail(initialDetail());
    loadedRef.current = null;
  }, [clearVersion]);

  useEffect(() => {
    if (!loaded) return;
    const { ticket } = loaded;
    const money = (value: number) => value.toFixed(2);

    setRows(
      padLines(
        ticket.lines.map((line) => ({
          ...emptyLine(),
          lkpLineCustomer: line.lkpLineCustomer || null,
          lkpLineDivision: line.lkpLineDivision,
          txtLineBType: line.txtLineBType,
          txtLineFare: money(line.txtLineFare),
          txtLineTax: money(line.txtLineTax),
          txtLineCDAmt: line.txtLineCDAmt !== 0 ? money(line.txtLineCDAmt) : "",
          txtLineSChg: line.txtLineSChg !== 0 ? money(line.txtLineSChg) : "",
          txtLineSChgV: money(line.txtLineSChgV),
          txtLineInvAmt: money(line.txtLineInvAmt),
          txtLineVATAmt: line.txtLineVATAmt,
          txtLineHCharge: line.txtLineHCharge,
          txtLineHSCVATAmt: line.txtLineHSCVATAmt,
          txtLineMF: line.txtLineMF,
          txtLineMFWOVAT: line.txtLineMFWOVAT,
          txtLineMFVATAmt: line.txtLineMFVATAmt,
          txtLineSChgType: line.txtLineSChgType,
          txtLineSChgPer: line.txtLineSChgPer,
        })),
      ),
    );
    setDetail({
      ...initialDetail(),
      txtRef1: ticket.txtRef1,
      txtRef2: ticket.txtRef2,
      txtRef3: ticket.txtRef3,
      txtRef4: ticket.txtRef4,
      txtKbAmt: String(ticket.txtKbAmt),
      lkpKbAccount: ticket.lkpKbAccount || null,
      txtInvNote: ticket.txtInvNote,
      txtNote: ticket.txtNote,
    });
    setActiveKey(null);

    loadedRef.current = context ? { box: context.boxDorI, service: context.serviceId } : null;
    lastPanelKey.current = panelKey;

    // the divisions of the loaded customers, for the Division list
    ticket.lines.forEach((line) => {
      const id = line.lkpLineCustomer;
      if (!id) return;
      getTicketSalesCustomerDivisions(PstrCoID, id)
        .then((data) => setDivisionsByCustomer((prev) => ({ ...prev, [id]: data })))
        .catch((err: unknown) => console.error("Failed to load divisions:", err));
    });
  }, [loaded?.version]);

  useEffect(() => {
    if (!context || lastPanelKey.current === panelKey) return;
    lastPanelKey.current = panelKey;
    loadedRef.current = null; // the fares changed: the old form worked the policy out again

    setRows((prev) =>
      padLines(
        prev.map((row, index) =>
          index === 0 && row.lkpLineCustomer
            ? recalcRow(
                {
                  ...row,
                  txtLineFare: (context.sFare + context.supFee).toFixed(2),
                  txtLineTax: context.tax.toFixed(2),
                },
                true,
              )
            : row,
        ),
      ),
    );
  }, [panelKey]);

  /* D/I, VAT %, service type, merchant, customers or policies changed: every line again. */
  const settingsKey = context
    ? `${context.dorI}|${context.boxDorI}|${context.vatPer}|${context.serviceId}|${context.merchantIsAirline}`
    : "";

  useEffect(() => {
    if (!context) return;

    // a loaded ticket keeps its saved service charge while the D/I box and the service are as they were saved
    const keepSaved =
      loadedRef.current !== null &&
      loadedRef.current.box === context.boxDorI &&
      loadedRef.current.service === context.serviceId;
    if (!keepSaved) loadedRef.current = null;

    setRows((prev) =>
      prev.map((row) =>
        row.lkpLineCustomer || !isEmptyLine(row) ? recalcRow(row, !keepSaved) : row,
      ),
    );
  }, [settingsKey, customers, policies]);

  /* Fills the division of a row with the customer's first division, when the
     customer has one and the row still has no division. */
  const prefillDivision = (
    key: number,
    customerId: string,
    divisions: CustomerDivisionRecord[],
  ) => {
    const first = divisions[0];
    if (!first) return;

    setRows((prev) =>
      padLines(
        prev.map((row) =>
          row.key === key && row.lkpLineCustomer === customerId && !row.lkpLineDivision
            ? { ...row, lkpLineDivision: first.fdivid }
            : row,
        ),
      ),
    );
  };

  const handleCustomerChange = (key: number, customerId: string | null) => {
    loadedRef.current = null; // another customer: its policy applies
    // a new customer clears the division (it belonged to the old customer) and takes its policy
    // the first line always carries the fares panel (old SetRowCellValue(0, ...)): a customer picked
    // there takes the panel's Fare (S. Fare + Sup. Fee) and Tax when the line has none yet
    const isFirstLine = rows[0]?.key === key;
    const row = rows.find((r) => r.key === key);
    const fromPanel =
      context && customerId && isFirstLine && row && !row.txtLineFare && !row.txtLineTax
        ? {
            txtLineFare: (context.sFare + context.supFee).toFixed(2),
            txtLineTax: context.tax.toFixed(2),
          }
        : {};

    // B.Type is filled from the customer account (tblaccountcs.fbussinesstype); it can still be changed
    const businessType =
      customers.find((c) => c.fcsaccountid === customerId)?.fbussinesstype?.trim() ?? "";

    updateRow(
      key,
      { lkpLineCustomer: customerId, lkpLineDivision: "", txtLineBType: businessType, ...fromPanel },
      true,
    );

    // KB. Account = the KB account of the customer (tblaccountcs.fkbaccountid); a customer without one has no KB. Amt.
    if (context && isFirstLine) {
      const kbAccountId = customers.find((c) => c.fcsaccountid === customerId)?.fkbaccountid ?? null;
      setDetail((prev) => ({
        ...prev,
        lkpKbAccount: kbAccountId,
        txtKbAmt: kbAccountId ? prev.txtKbAmt : "0",
      }));
    }

    if (!customerId) return;

    // already loaded for this customer: fill the division straight away
    const loaded = divisionsByCustomer[customerId];
    if (loaded) {
      prefillDivision(key, customerId, loaded);
      return;
    }

    getTicketSalesCustomerDivisions(PstrCoID, customerId)
      .then((data) => {
        setDivisionsByCustomer((prev) => ({ ...prev, [customerId]: data }));
        prefillDivision(key, customerId, data);
      })
      .catch((err: unknown) =>
        console.error("Failed to load divisions:", err),
      );
  };

  const handleAction = async (name: ActionName) => {
    if ((name === "customerAttach" || name === "supplierAttach") && !attachEnabled) return; // Ticket Sales: a saved ticket only
    switch (name) {
      case "customerAttach":
        // the Ticket Sales screen opens its own Customer Attach popup (CustomerAttachModal); the heading names the customer
        onAction?.(name, {
          txtCustomerName:
            customers.find((c) => c.fcsaccountid === rows.find((row) => row.lkpLineCustomer)?.lkpLineCustomer)?.fcsaccountname ?? "",
        });
        break;

      case "save": {
        const lines: TicketLinePayload[] = rows
          .filter((row) => !isEmptyLine(row))
          .map((row) => ({
            lkpLineCustomer: row.lkpLineCustomer,
            lkpLineDivision: row.lkpLineDivision,
            txtLineBType: row.txtLineBType,
            txtLineFare: toNumber(row.txtLineFare),
            txtLineTax: toNumber(row.txtLineTax),
            txtLineCDAmt: toNumber(row.txtLineCDAmt),
            txtLineSChg: toNumber(row.txtLineSChg),
            txtLineVATAmt: row.txtLineVATAmt,
            txtLineSChgV: toNumber(row.txtLineSChgV),
            txtLineInvAmt: toNumber(row.txtLineInvAmt),
            txtLineVATPer: context?.vatPer ?? 0,
            txtLineHCharge: row.txtLineHCharge,
            txtLineHSCVATAmt: row.txtLineHSCVATAmt,
            txtLineMF: row.txtLineMF,
            txtLineMFWOVAT: row.txtLineMFWOVAT,
            txtLineMFVATAmt: row.txtLineMFVATAmt,
            txtLineSChgType: row.txtLineSChgType,
            txtLineSChgPer: row.txtLineSChgPer,
          }));
        const detailPayload: TicketDetailPayload = {
          txtRef1: detail.txtRef1,
          txtRef2: detail.txtRef2,
          txtRef3: detail.txtRef3,
          txtRef4: detail.txtRef4,
          txtKbAmt: toNumber(detail.txtKbAmt),
          lkpKbAccount: detail.lkpKbAccount,
          txtInvNote: detail.txtInvNote,
          txtNote: detail.txtNote,
        };

        // 1) the rules of the form (the old ValidateMe)
        if (onValidate && !onValidate(lines, detailPayload)) break;

        // 2) the rules of the customer lines (the old ValidateGrid)
        if (context) {
          const result = validateTicketLines(
            lines.map((line) => ({
              customer: line.lkpLineCustomer,
              division: line.lkpLineDivision,
              sChg: line.txtLineSChg,
              sChgV: line.txtLineSChgV,
              invAmt: line.txtLineInvAmt,
            })),
            {
              vatPer: context.vatPer,
              isVoid: context.isVoid,
              customerHasDivision: (customerId) => (divisionsByCustomer[customerId]?.length ?? 0) > 0,
            },
          );
          if (result.error) {
            notify.error(result.error.message);
            break;
          }
          if (result.confirm && !(await confirm({ message: result.confirm }))) break;
        }

        // 3) the References the customer needs: a Ref. ticked on the Customer screen must be filled in the ticket; "NIL" or "NA" is
        //    fine when there is nothing to enter, a blank is not
        if (context) {
          const lineCustomers = lines.map((line) => customers.find((c) => c.fcsaccountid === line.lkpLineCustomer));
          const refs = [
            { no: 1, value: detailPayload.txtRef1, needed: lineCustomers.some((c) => c?.frefno1) },
            { no: 2, value: detailPayload.txtRef2, needed: lineCustomers.some((c) => c?.frefno2) },
            { no: 3, value: detailPayload.txtRef3, needed: lineCustomers.some((c) => c?.frefno3) },
            { no: 4, value: detailPayload.txtRef4, needed: lineCustomers.some((c) => c?.frefno4) },
          ];
          const blank = refs.find((ref) => ref.needed && ref.value.trim() === "");
          if (blank) {
            notify.error(`Please input 'Ref. ${blank.no}' (Enter NIL or NA if there is none)`);
            document.getElementById(`txtRef${blank.no}`)?.focus();
            break;
          }
        }

        onSave?.(lines, detailPayload);
        break;
      }

      case "delete":
        if (onDeleteTicket) {
          onDeleteTicket();
          break;
        }
        // remove the highlighted line
        setRows((prev) =>
          padLines(prev.filter((row) => row.key !== activeKey)),
        );
        setActiveKey(null);
        break;

      case "cancel":
        setRows(padLines([]));
        setActiveKey(null);
        setDetail(initialDetail());
        onAction?.(name); // the screen clears its own boxes too
        break;

      case "close":
        setRows(padLines([]));
        setActiveKey(null);
        setDetail(initialDetail());
        onClose?.();
        break;

      default:
        console.log(name);
        onAction?.(name);
    }
  };

  /* Alt+S = Save, Alt+M = Modify (the same button: the label says which), Alt+D = Delete, as in the old form and STOCK.
     Window-level, so it works wherever the cursor is, also in an open dropdown. Only on the Ticket Sales screen. */
  useAltShortcuts(
    context
      ? {
          s: () => {
            if (saveLabel === "Save") void handleAction("save");
          },
          m: () => {
            if (saveLabel === "Modify") void handleAction("save");
          },
          d: () => void handleAction("delete"),
          // Ctrl: S = Save / Modify (the same button), D = Delete, P = Print, F = Search, K = Clear
          "ctrl+s": () => void handleAction("save"),
          "ctrl+d": () => void handleAction("delete"),
          "ctrl+p": () => void handleAction("print"),
          "ctrl+f": () => void handleAction("search"),
          "ctrl+k": () => void handleAction("cancel"),
        }
      : {},
  );

  const body = (
    <div className="flex flex-col gap-3  ">
      <TicketLinesGrid
        rows={rows}
        customers={customers}
        divisionsByCustomer={divisionsByCustomer}
        activeKey={activeKey}
        onActivate={setActiveKey}
        onCustomerChange={handleCustomerChange}
        onDivisionChange={(key, division) => updateRow(key, { lkpLineDivision: division })}
        onMoneyChange={(key, field, value) => {
          if (field === "txtLineSChgV" && context) {
            setRows((prev) =>
              padLines(
                prev.map((row) =>
                  row.key === key
                    ? {
                        ...row,
                        txtLineSChgV: (
                          toNumber(value) - toNumber(row.txtLineSChg)
                        ).toFixed(2),
                      }
                    : row,
                ),
              ),
            );
            return;
          }

          field === "txtLineInvAmt" && context
            ? // a typed Inv. Amt. is kept as typed (it is not worked out again until another amount of the line changes)
              setRows((prev) =>
                padLines(prev.map((row) => (row.key === key ? { ...row, txtLineInvAmt: value } : row))),
              )
            : updateRow(key, { [field]: value }, field === "txtLineFare" || field === "txtLineTax");
        }}
        onInvAmtCommit={applyTypedInvAmt}
        calculated={context !== undefined}
        onTypeChange={(key, type) => updateRow(key, { txtLineBType: type })}
      />
      <div
        className={
          attachEnabled
            ? "contents"
            : "contents [&_#btnCustomerAttach]:pointer-events-none [&_#btnCustomerAttach]:opacity-50 [&_#btnSupplierAttach]:pointer-events-none [&_#btnSupplierAttach]:opacity-50"
        }
      >
        <TicketLinesFields
          page={"other"}
          form={detail}
          set={set}
          profitAmt={profitAmt}
          onAction={handleAction}
          kbAccountOptions={context ? kbAccountOptions : undefined}
          kbAmtDisabled={context !== undefined && !kbCustomer?.fkbaccountid}
        />
      </div>
      <TicketLinesActions
        onAction={handleAction}
        enabled={enabled}
        variant={actionVariant}
        saveLabel={saveLabel}
      />
      {dialog}
      {messageDialog}
    </div>
  );

  if (embedded) return body;

  return (
    <div className={`flex min-h-fit w-full items-start justify-center bg-white pb-3 ${context ? "px-0" : "px-4"}`}>
      <div className="min-h-fit w-full max-w-375 bg-white p-0">
        {/* on the Ticket Sales screen the grid sits in the same column as the panels above it: no extra frame or side space */}
        <main className={`w-full overflow-hidden bg-white -mt-3 ${context ? "" : "border border-gray-300 rounded-sm shadow-sm"}`}>
          
          <section className="px-3.5 pb-3 pt-3">{body}</section>
        </main>
      </div>
    </div>
  );
};

export default TicketLinesPage;