import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Row } from "@/types/user";
import seed from "@/data/seed";

type UpdatePayload = {
  id: string;
  key: keyof Row | string;
  value: string | number;
};

const rowsSlice = createSlice({
  name: "rows",
  initialState: seed as Row[],
  reducers: {
    setRows: (_state, action: PayloadAction<Row[]>) => action.payload,
    updateCell: (state, action: PayloadAction<UpdatePayload>) => {
      const i = state.findIndex((r) => r.id === action.payload.id);
      if (i === -1) return;
      state[i] = { ...state[i], [action.payload.key]: action.payload.value };
    },
    deleteRow: (state, action: PayloadAction<string>) =>
      state.filter((r) => r.id !== action.payload),
  },
});

export const { setRows, updateCell, deleteRow } = rowsSlice.actions;
export default rowsSlice.reducer;
