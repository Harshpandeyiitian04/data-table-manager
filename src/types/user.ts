export type ColumnKey = "name" | "email" | "age" | "role" | string;
export type Row = {
  id: string;
  name: string;
  email: string;
  age: number;
  role: string;
  [k: string]: string | number;
};
export type Column = {
  key: ColumnKey;
  label: string;
  visible: boolean;
  order: number;
};
