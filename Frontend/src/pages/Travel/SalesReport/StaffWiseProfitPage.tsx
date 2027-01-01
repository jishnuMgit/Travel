import { useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import Header from "../../../components/common/Header";
import CommonTableSelect, {
  type TableSelectOption,
} from "../../../components/common/CommonTableSelect";
import CustomLinkedPairSelect, {
  type PairSelectOption,
} from "../../../components/common/CustomLinkedPairSelect";

dayjs.extend(customParseFormat);

type FormState = {
  rdgbranch: string;
  branch: string | null;
  rdgstaff: string;
  staff: string | null;
  fromDate: string;
  toDate: string;
  reportType: string;
  saleMode: string;
  paymentMode: string;
  invoiceMode: string;
  regionMode: string;
  orderBy: string;
  categoryMode: string;
  includeIncentive: boolean;
};

const DATE_FORMAT = "DD/MM/YYYY";
const branchOptions: TableSelectOption[] = [
  { value: "JEDDAH", label: "JEDDAH", id: "JH" },
  { value: "RIYADH", label: "RIYADH", id: "RH" },
];
const branchColumns = [
  { key: "label", label: "Branch", width: "1fr" },
  { key: "id", label: "ID", width: "70px", align: "right" as const },
];
const staffOptions: PairSelectOption[] = [
  { value: "STF001", firstLabel: "STF001", secondLabel: "Staff One" },
  { value: "STF002", firstLabel: "STF002", secondLabel: "Staff Two" },
];
const initialForm = (): FormState => ({
  rdgbranch: "One Branch",
  branch: "JEDDAH",
  rdgstaff: "All Staff",
  staff: null,
  fromDate: dayjs().startOf("month").format(DATE_FORMAT),
  toDate: dayjs().format(DATE_FORMAT),
  reportType: "Summary",
  saleMode: "Net",
  paymentMode: "All",
  invoiceMode: "All",
  regionMode: "Both",
  orderBy: "Staff ID",
  categoryMode: "All",
  includeIncentive: false,
});

type SetField = <K extends keyof FormState>(
  key: K,
  value: FormState[K],
) => void;
type PartProps = { form: FormState; set: SetField };

const RadioGroup: React.FC<{
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}> = ({ name, options, value, onChange, className = "" }) => (
  <div className={`flex flex-col gap-2.5 border border-[#d5dce2] bg-white px-3 py-2.5 ${className}`}>
    {options.map((option) => {
      const checked = value === option;
      return (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-2 whitespace-nowrap select-none"
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={checked}
            onChange={() => onChange(option)}
            className="sr-only"
          />
          <span
            className={`flex h-3.75 w-3.75 shrink-0 items-center justify-center rounded-full border ${
              checked ? "border-[#64d96e]" : "border-[#cbd3dc]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full bg-[#64d96e] ${
                checked ? "opacity-100" : "opacity-0"
              }`}
            />
          </span>
          <span className="text-[12px] text-[#35445a]">{option}</span>
        </label>
      );
    })}
  </div>
);

const DateField: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ id, label, value, onChange }) => (
  <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DatePicker
      value={value ? dayjs(value, DATE_FORMAT) : null}
      onChange={(date) =>
        onChange(date?.isValid() ? date.format(DATE_FORMAT) : "")
      }
      format={DATE_FORMAT}
      slotProps={{
        textField: { id, slotProps: { htmlInput: { "aria-label": label } } },
        openPickerButton: { sx: { padding: "2px", margin: 0 } },
        inputAdornment: { sx: { margin: 0, padding: 0 } },
      }}
      sx={{
        width: "140px",
        "& .MuiPickersInputBase-root": {
          width: "140px",
          height: "30px",
          minHeight: "30px",
          boxSizing: "border-box",
          borderRadius: "4px",
          backgroundColor: "#fff",
          fontSize: "12px",
          padding: 0,
          overflow: "hidden",
        },
        "& .MuiPickersInputBase-sectionsContainer": {
          paddingLeft: "8px !important",
          paddingRight: "0 !important",
          overflow: "hidden",
        },
        "& .MuiPickersInputBase-sectionContent": {
          fontSize: "12px",
          color: "#344054",
        },
        "& .MuiIconButton-root": { width: "24px", height: "24px", padding: "2px" },
        "& .MuiSvgIcon-root": { fontSize: "16px" },
        "& .MuiPickersOutlinedInput-notchedOutline": {
          borderColor: "#B7C7D7 !important",
        },
        "& .MuiPickersInputBase-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline":
          { borderColor: "#B7C7D7 !important", borderWidth: "1px" },
      }}
    />
  </LocalizationProvider>
);

const leftRow = "grid grid-cols-[125px_minmax(0,1fr)] items-center gap-4";

const LeftFilters: React.FC<PartProps> = ({ form, set }) => (
  <div className="flex min-w-0 flex-col gap-3">
    <div className={leftRow}>
      <RadioGroup
        name="rdgbranch"
        options={["One Branch", "All Branch"]}
        value={form.rdgbranch}
        onChange={(value) => set("rdgbranch", value)}
      />
      {form.rdgbranch === "One Branch" && (
        <div className="w-62.5 max-w-full">
          <CommonTableSelect
            inputId="lkpBranch"
            options={branchOptions}
            value={branchOptions.find((o) => o.value === form.branch) ?? null}
            onChange={(option: TableSelectOption | null) =>
              set("branch", option?.value ?? null)
            }
            columns={branchColumns}
            width="250px"
            menuWidth="305px"
            placeholder="Select Branch"
          />
        </div>
      )}
    </div>
    <div className={leftRow}>
      <RadioGroup
        name="rdgstaff"
        options={["One Staff", "All Staff"]}
        value={form.rdgstaff}
        onChange={(value) => set("rdgstaff", value)}
      />
      {form.rdgstaff === "One Staff" && (
        <CustomLinkedPairSelect
          firstInputId="lkpStaffID"
          secondInputId="lkpStaffName"
          options={staffOptions}
          firstValue={form.staff}
          secondValue={form.staff}
          onChange={(option) => set("staff", option?.value ?? null)}
          firstHeader="Staff ID"
          secondHeader="Staff Name"
          isSearchable={false}
        />
      )}
    </div>
    <div className={leftRow}>
      <div className="flex h-7.5 items-center justify-end border border-[#d5dce2] bg-[#fafbfc] px-2 text-[12px] text-[#405066]">
        Period :
      </div>
      <div className="flex items-center gap-5">
        <DateField
          id="dtpFromDate"
          label="From Date"
          value={form.fromDate}
          onChange={(value) => set("fromDate", value)}
        />
        <DateField
          id="dtpToDate"
          label="To Date"
          value={form.toDate}
          onChange={(value) => set("toDate", value)}
        />
      </div>
    </div>
  </div>
);

/* Right side, 3 equal columns
   row 1 : Sales / Refund / Net | Cash / Credit / All | Not-Invoiced / Invoiced
   row 2 : Travel / Tourism     | Domestic / Intl     | Order By             */
const RightFilters: React.FC<PartProps> = ({ form, set }) => (
  <div className="grid w-108 shrink-0 grid-cols-3 gap-2.5 max-[1231px]:w-full max-[1231px]:max-w-108">
    <RadioGroup
      name="saleMode"
      options={["Sales", "Refund", "Sales & Refund", "Net"]}
      value={form.saleMode}
      onChange={(value) => set("saleMode", value)}
    />
    <RadioGroup
      name="paymentMode"
      options={["Cash", "Credit", "All"]}
      value={form.paymentMode}
      onChange={(value) => set("paymentMode", value)}
    />
    <RadioGroup
      name="invoiceMode"
      options={["Not-Invoiced", "Invoiced", "All"]}
      value={form.invoiceMode}
      onChange={(value) => set("invoiceMode", value)}
    />
    <RadioGroup
      name="categoryMode"
      options={["Travel", "Tourism", "All"]}
      value={form.categoryMode}
      onChange={(value) => set("categoryMode", value)}
    />
    <RadioGroup
      name="regionMode"
      options={["Domestic", "International", "Both"]}
      value={form.regionMode}
      onChange={(value) => set("regionMode", value)}
    />
    <fieldset className="-mt-2 min-w-0 border border-[#d5dce2] px-3 pb-2.5">
      <legend className="mx-auto whitespace-nowrap px-1.5 text-[12px] text-[#405066]">
        Order By
      </legend>
      <RadioGroup
        name="orderBy"
        options={["Staff ID", "Billing Amt", "Profit Amt.", "Profit %"]}
        value={form.orderBy}
        onChange={(value) => set("orderBy", value)}
        className="border-0! p-0!"
      />
    </fieldset>
  </div>
);

const StaffWiseProfitPage = () => {
  const [form, setForm] = useState<FormState>(initialForm);
  const set: SetField = (key, value) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const handlePrint = () => {
    console.log({
      ...form,
      branch: form.rdgbranch === "One Branch" ? form.branch : null,
      staff: form.rdgstaff === "One Staff" ? form.staff : null,
    });
  };

  return (
    <div className="flex min-h-screen w-full items-start justify-center bg-white px-4 py-4">
      <div className="min-h-fit w-300 max-w-full bg-white">
        {/* no overflow-hidden here, so the select menus are not clipped */}
        <main className="w-full border border-gray-400 bg-white">
          <Header Name="Staff wise Profit" />
          <section className="px-3.5 pb-5 pt-3">
            <div className="flex gap-4 max-[1231px]:flex-col">
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <LeftFilters form={form} set={set} />
                <div className="flex flex-wrap items-end gap-3">
                  <RadioGroup
                    name="reportType"
                    options={["Detail", "Summary"]}
                    value={form.reportType}
                    onChange={(value) => set("reportType", value)}
                    className="w-31.25"
                  />
                  <div className="flex gap-2">
                    <button type="button" onClick={handlePrint} className="btn-style">
                      <u>P</u>rint
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(initialForm())}
                      className="btn-style"
                    >
                      <u>C</u>lose
                    </button>
                  </div>
                  <label
                    htmlFor="chkIncludeIncentive"
                    className="ml-auto flex h-7.5 cursor-pointer items-center gap-2 border border-[#d5dce2] bg-white px-2.5 text-[12px] text-[#405066] select-none"
                  >
                    <input
                      id="chkIncludeIncentive"
                      type="checkbox"
                      checked={form.includeIncentive}
                      onChange={(event) =>
                        set("includeIncentive", event.target.checked)
                      }
                      className="h-4 w-4 accent-[#64d96e]"
                    />
                    Include Incentive
                  </label>
                </div>
              </div>
              <RightFilters form={form} set={set} />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default StaffWiseProfitPage;