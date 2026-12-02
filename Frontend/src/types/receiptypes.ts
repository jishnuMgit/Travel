// The option of a select box (a value and the text shown). The same type as types/receiptypes.ts of the STOCK project (only this one, the
// other types of that file belong to the Receipt screen).
export interface SelectOption {
  value: string;
  label: string;
  id?: string;
  name?: string;
}
