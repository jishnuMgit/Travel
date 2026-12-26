// import Select from "react-select";
// import selectComponents from "./selectComponents";
// import { fieldSelectProps } from "./Combo";

// type DetailForm = {
//   txtRef1: string;
//   txtRef2: string;
//   txtRef3: string;
//   txtRef4: string;
//   txtPostNo: string; // read-only
//   txtKbAmt: string;
//   lkpKbAccount: string | null;
//   txtInvNote: string;
//   txtNote: string;
// };

// type SetDetail = <K extends keyof DetailForm>(
//   key: K,
//   value: DetailForm[K],
// ) => void;

// const inputClass = " w-full min-w-0 input-style";

// const readOnlyClass =
//   "h-[30px]  min-w-0 rounded-[4px] border border-[#cfd7df] bg-[#eef1f4] px-2 text-[12px] text-[#24364d] outline-none";
// type Option = { value: string; label: string };
// const panelClass = "border border-gray-300 rounded-sm bg-[#fcfdfe] p-3 ";
// const kbAccountOptions: Option[] = [
//   { value: "KB1", label: "KB ACCOUNT 1" },
//   { value: "KB2", label: "KB ACCOUNT 2" },
// ];

// /* 3b. Reference fields, Post No., KB. and notes -------------------------
//    12-column grid, four column groups of 3 columns each. Every row uses the
//    same label width per group, so the boxes line up.                      */
// const LA = "w-[64px]"; // Ref. 1, Post No., INV. Note
// const LB = "w-[84px] -ml-5"; // Ref. 2, KB. Account, Note
// const LC = "w-[76px]"; // Ref. 3, Profit Amt.
// const LD = "w-[52px]"; // Ref. 4

// const formatMoney = (value: number) =>
//   value.toLocaleString("en-US", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });

// const Field: React.FC<{
//   label: string;
//   htmlFor?: string;
//   className?: string;
//   labelClassName?: string;
//   children: React.ReactNode;
// }> = ({ label, htmlFor, className = "", labelClassName = "", children }) => (
//   <div className={`flex min-w-0 items-center gap-2 ${className}`}>
//     <label
//       htmlFor={htmlFor}
//       className={`shrink-0 whitespace-nowrap text-right text-[12px] text-[#405066] ${labelClassName}`}
//     >
//       {label}
//     </label>
//     <div className="flex min-w-0 flex-1 items-center gap-1.5">{children}</div>
//   </div>
// );

// const TicketLinesFields: React.FC<{
//   page: string;
//   form: DetailForm;
//   set: SetDetail;
//   profitAmt: number;
//   onAction?: (name: "customerAttach" | "supplierAttach") => void;
//   /** the KB. Account list; without it the sample list is shown (the other screens) */
//   kbAccountOptions?: Option[];
//   /** KB. Amt. cannot be typed (Ticket Sales: the customer has no KB account) */
//   kbAmtDisabled?: boolean;
// }> = ({
//   page,
//   form,
//   set,
//   profitAmt,
//   onAction,
//   kbAccountOptions: kbAccountList,
//   kbAmtDisabled = false,
// }) => (
//   <div
//     className={`${panelClass} grid grid-cols-1 items-center gap-x-4  md:grid-cols-2 lg:grid-cols-12 relative h-[155px]`}
//   >
//     {/* row 1 : Ref. 1 | Ref. 2 | Ref. 3 | Ref. 4 */}
//     <Field
//       label="Ref. 1 :"
//       htmlFor="txtRef1"
//       labelClassName={LA}
//       className="lg:col-span-3 -ml-2"
//     >
//       <input
//         id="txtRef1"
//         value={form.txtRef1}
//         onChange={(event) => set("txtRef1", event.target.value)}
//         className={inputClass}
//       />
//     </Field>
//     <Field
//       label="Ref. 2 :"
//       htmlFor="txtRef2"
//       labelClassName={LB}
//       className="lg:col-span-3"
//     >
//       <input
//         id="txtRef2"
//         value={form.txtRef2}
//         onChange={(event) => set("txtRef2", event.target.value)}
//         className={inputClass}
//       />
//     </Field>
//     <Field
//       label="Ref. 3 :"
//       htmlFor="txtRef3"
//       labelClassName={LC}
//       className="lg:col-span-3"
//     >
//       <input
//         id="txtRef3"
//         value={form.txtRef3}
//         onChange={(event) => set("txtRef3", event.target.value)}
//         className={inputClass}
//       />
//     </Field>
//     <Field
//       label="Ref. 4 :"
//       htmlFor="txtRef4"
//       labelClassName={LD}
//       className="lg:col-span-3"
//     >
//       <input
//         id="txtRef4"
//         value={form.txtRef4}
//         onChange={(event) => set("txtRef4", event.target.value)}
//         className={inputClass}
//       />
//     </Field>

//     {/* row 2 : Post No. + KB. Amt. | KB. Account | Profit Amt. */}
//     <div className="flex min-w-0 items-center gap-3 md:col-span-2 lg:col-span-2 -mt-4">
//       <Field
//         label="KB. Amt. :"
//         htmlFor="txtKbAmt"
//         className="min-w-0 flex-1"
//       >
//         <div className="w-[100px]">
//           <input
//             id="txtKbAmt"
//             inputMode="numeric"
//             value={form.txtKbAmt}
//             readOnly={kbAmtDisabled}
//             tabIndex={kbAmtDisabled ? -1 : undefined}
//             onFocus={(event) => event.target.select()}
//             onChange={(event) => {
//               if (/^\d*\.?\d{0,2}$/.test(event.target.value))
//                 set("txtKbAmt", event.target.value);
//             }}
//             className={`${inputClass}  w-[200px] text-right ${kbAmtDisabled ? "!bg-[#eef1f4]" : ""}`}
//           />
//         </div>
//       </Field>
//     </div>
//     <Field label="KB. Account :" labelClassName={LB} className="lg:col-span-4 -mt-4">
//       <div className="min-w-0 flex-1">
//         <Select
//           inputId="lkpKbAccount"
//           instanceId="lkpKbAccount"
//           components={selectComponents}
//           options={kbAccountList ?? kbAccountOptions}
//           value={
//             (kbAccountList ?? kbAccountOptions).find(
//               (o) => o.value === form.lkpKbAccount,
//             ) ?? null
//           }
//           onChange={(option) => set("lkpKbAccount", option?.value ?? null)}
//           {...fieldSelectProps}
//         />
//       </div>
//     </Field>
//     <Field label="Profit Amt. :" labelClassName={LC} className="lg:col-span-4 -mt-4">
//       <input
//         id="txtProfitAmt"
//         readOnly
//         tabIndex={-1}
//         value={formatMoney(profitAmt)}
//         className={`${readOnlyClass} text-right w-[20%]`}
//       />
//     </Field>
//     {/* <Field label="Post No. :" labelClassName={LA} className="min-w-0 md:col-span-2 lg:col-span-2 w-[80%] mr-10">
//         <input
//           id="txtPostNo"
//           readOnly
//           tabIndex={-1}
//           value={form.txtPostNo}
//           className={readOnlyClass}
//         />
//       </Field> */}
      
//     {onAction && (
//       <div
//         className={`flex flex-col items-stretch justify-center gap-1 md:col-span-2 lg:col-span-2 lg:row-span-2  ${
//           page === "hotel" ? "ml-26" : "ml-25"
//         }`}
//       >
//         <button
//           id="btnCustomerAttach"
//           type="button"
//           onClick={() => onAction("customerAttach")}
//           className="btn-style h-[30px] min-w-0 px-2 text-[12px] whitespace-nowrap max-w-30 "
//         >
//           Cust. Attach
//         </button>
//         <button
//           id="btnSupplierAttach"
//           type="button"
//           onClick={() => onAction("supplierAttach")}
//           className="btn-style h-[30px] min-w-0 px-2 text-[12px] whitespace-nowrap max-w-30"
//         >
//           Supp. Attach
//         </button>
//       </div>
//     )}


//     {/* row 3 : INV. Note | Note */}
//     <Field
//       label="INV. Note :"
//       htmlFor="txtInvNote"
//       labelClassName={LA}
//       className="lg:col-span-4 -ml-2 -mt-10"
//     >
//       <input
//         id="txtInvNote"
//         value={form.txtInvNote}
//         onChange={(event) => set("txtInvNote", event.target.value)}
//         className={inputClass}
//       />
//     </Field>
//     <Field
//       label="Note :"
//       htmlFor="txtNote"
//       labelClassName={LB}
//       className="md:col-span-2 lg:col-span-6 -mt-10"
//     >
//       <input
//         id="txtNote"
//         value={form.txtNote}
//         onChange={(event) => set("txtNote", event.target.value)}
//         className={`${inputClass} w-[150%]`}
//       />
//     </Field>
//   </div>
// );

// export default TicketLinesFields;

import Select from "react-select";
import selectComponents from "./selectComponents";
import { fieldSelectProps } from "./Combo";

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

const inputClass = "w-full min-w-0 input-style";

const readOnlyClass =
  "h-[30px] w-full min-w-0 rounded-[4px] border border-[#cfd7df] bg-[#eef1f4] px-2 text-[12px] text-[#24364d] outline-none";
type Option = { value: string; label: string };
const panelClass = "border border-gray-300 rounded-sm bg-[#fcfdfe] p-3";
const kbAccountOptions: Option[] = [
  { value: "KB1", label: "KB ACCOUNT 1" },
  { value: "KB2", label: "KB ACCOUNT 2" },
];

/* One label width per column, so the boxes line up down each column. */
const L1 = "w-[70px]"; // Ref. 1, Ref. 2, INV. Note
const L2 = "w-[52px]"; // Ref. 3, Ref. 4, Note
const L3 = "w-[84px]"; // KB. Amt., KB. Account
const L4 = "w-[100px]"; // Profit Amt.

const formatMoney = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const Field: React.FC<{
  label: string;
  htmlFor?: string;
  labelClassName?: string;
  children: React.ReactNode;
}> = ({ label, htmlFor, labelClassName = "", children }) => (
  <div className="flex min-w-0 items-center gap-2">
    <label
      htmlFor={htmlFor}
      className={`shrink-0 whitespace-nowrap text-right text-[12px] text-[#405066] ${labelClassName}`}
    >
      {label}
    </label>
    <div className="flex min-w-0 flex-1 items-center gap-1.5">{children}</div>
  </div>
);

const TicketLinesFields: React.FC<{
  form: DetailForm;
  set: SetDetail;
  profitAmt: number;
  onAction?: (name: "customerAttach" | "supplierAttach") => void;
  /** false: Cust. Attach / Supp. Attach are disabled */
  attachEnabled?: boolean;
  /** the KB. Account list; without it the sample list is shown (the other screens) */
  kbAccountOptions?: Option[];
  /** KB. Amt. cannot be typed (Ticket Sales: the customer has no KB account) */
  kbAmtDisabled?: boolean;
}> = ({
  form,
  set,
  profitAmt,
  onAction,
  attachEnabled = true,
  kbAccountOptions: kbAccountList,
  kbAmtDisabled = false,
}) => {
  const accountOptions = kbAccountList ?? kbAccountOptions;

  return (
    <div className={`${panelClass} flex flex-col gap-4 lg:flex-row lg:gap-6`}>
      {/* Column 1 : Ref. 1 / Ref. 2 / INV. Note */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Field label="Ref. 1 :" htmlFor="txtRef1" labelClassName={L1}>
          <input
            id="txtRef1"
            value={form.txtRef1}
            onChange={(e) => set("txtRef1", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Ref. 2 :" htmlFor="txtRef2" labelClassName={L1}>
          <input
            id="txtRef2"
            value={form.txtRef2}
            onChange={(e) => set("txtRef2", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="INV. Note :" htmlFor="txtInvNote" labelClassName={L1}>
          <input
            id="txtInvNote"
            value={form.txtInvNote}
            onChange={(e) => set("txtInvNote", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      {/* Column 2 : Ref. 3 / Ref. 4 / Note */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Field label="Ref. 3 :" htmlFor="txtRef3" labelClassName={L2}>
          <div className="w-[90%]">
            <input
            id="txtRef3"
            value={form.txtRef3}
            onChange={(e) => set("txtRef3", e.target.value)}
            className={inputClass}
          />
          </div>
        </Field>
        <Field label="Ref. 4 :" htmlFor="txtRef4" labelClassName={L2}>
         <div className="w-[90%]">
           <input
            id="txtRef4"
            value={form.txtRef4}
            onChange={(e) => set("txtRef4", e.target.value)}
            className={inputClass}
          />
         </div>
        </Field>
        {/* Note : 220% of its normal width (20% more than before) */}
        <Field label="Note :" htmlFor="txtNote" labelClassName={L2}>
          <div className="w-[224.5%] min-w-0 shrink-0">
            <input
              id="txtNote"
              value={form.txtNote}
              onChange={(e) => set("txtNote", e.target.value)}
              className={inputClass}
            />
          </div>
        </Field>
      </div>

      {/* Column 3 : KB. Amt. + Profit Amt. / KB. Account */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {/* KB. Amt. */}
          <div className="w-[190px] shrink-0 -ml-12">
            <Field label="KB. Amt. :" htmlFor="txtKbAmt" labelClassName={L3}>
              <div className="w-[30%] min-w-[100px] shrink-0">
                <input
                  id="txtKbAmt"
                  inputMode="numeric"
                  value={form.txtKbAmt}
                  readOnly={kbAmtDisabled}
                  tabIndex={kbAmtDisabled ? -1 : undefined}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    if (/^\d*\.?\d{0,2}$/.test(e.target.value))
                      set("txtKbAmt", e.target.value);
                  }}
                  className={`${inputClass} text-right ${
                    kbAmtDisabled ? "!bg-[#eef1f4]" : ""
                  }`}
                />
              </div>
            </Field>
          </div>

          {/* Profit Amt. : moved next to KB. Amt. */}
          <div className="min-w-0 flex-1">
            <Field label="Profit Amt. :" labelClassName={`${L4} ml-12`}>
              <input
                id="txtProfitAmt"
                readOnly
                tabIndex={-1}
                value={formatMoney(profitAmt)}
                className={`${readOnlyClass} max-w-[100px] text-right`}
              />
            </Field>
          </div>
        </div>

        {/* KB. Account : 120% of its normal width */}
        <Field label="KB. Account :" labelClassName={`${L3}  -ml-12`}>
          <div className="w-[100%] min-w-0 shrink-0 ">
            <Select
              inputId="lkpKbAccount"
              instanceId="lkpKbAccount"
              components={selectComponents}
              options={accountOptions}
              value={
                accountOptions.find((o) => o.value === form.lkpKbAccount) ??
                null
              }
              onChange={(option) =>
                set("lkpKbAccount", option?.value ?? null)
              }
              {...fieldSelectProps}
            />
          </div>
        </Field>
      </div>

      {/* Column 4 : attach buttons (spacer keeps them on rows 2 and 3) */}
      {onAction && (
        <div className="flex min-w-0 flex-col gap-2 -ml-6 lg:w-[140px] lg:shrink-0 -mt-9">
          <div className="hidden h-[30px] lg:block" aria-hidden="true" />
          <div className="flex flex-col gap-1 ml-5">
            <button
              id="btnCustomerAttach"
              type="button"
              onClick={() => onAction("customerAttach")}
              disabled={!attachEnabled}
              className="btn-style h-[30px] max-w-30 whitespace-nowrap px-2 text-[12px]"
            >
              Cust. Attach
            </button>
            <button
              id="btnSupplierAttach"
              type="button"
              onClick={() => onAction("supplierAttach")}
              disabled={!attachEnabled}
              className="btn-style h-[30px] max-w-30 whitespace-nowrap px-2 text-[12px]"
            >
              Supp. Attach
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketLinesFields;