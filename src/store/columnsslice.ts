import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Column } from "@/types/user";

type ReorderPayload = { startIndex: number; endIndex: number };

const initialState: Column[] = [
  { key: "name", label: "Name", visible: true, order: 0 },
  { key: "email", label: "Email", visible: true, order: 1 },
  { key: "age", label: "Age", visible: true, order: 2 },
  { key: "role", label: "Role", visible: true, order: 3 },
];

const move = <T>(arr: T[], from: number, to: number) => {
  const a = arr.slice();
  const [item] = a.splice(from, 1);
  a.splice(to, 0, item);
  return a;
};

const columnsSlice = createSlice({
  name: "columns",
  initialState,
  reducers: {
    toggleVisibility: (state, action: PayloadAction<string>) => {
      const c = state.find((x) => x.key === action.payload);
      if (c) c.visible = !c.visible;
    },
    addColumn: (
      state,
      action: PayloadAction<{ key: string; label: string }>
    ) => {
      const exists = state.some((c) => c.key === action.payload.key);
      if (exists) return;
      const nextOrder = state.length
        ? Math.max(...state.map((c) => c.order)) + 1
        : 0;
      state.push({
        key: action.payload.key,
        label: action.payload.label,
        visible: true,
        order: nextOrder,
      });
    },
    reorderColumns: (state, action: PayloadAction<ReorderPayload>) => {
      const ordered = [...state].sort((a, b) => a.order - b.order);
      const moved = move(
        ordered,
        action.payload.startIndex,
        action.payload.endIndex
      );
      moved.forEach((c, i) => {
        const target = state.find((x) => x.key === c.key);
        if (target) target.order = i;
      });
    },
    loadFromStorage: (_state, action: PayloadAction<Column[]>) =>
      action.payload,
  },
});

export const { toggleVisibility, addColumn, reorderColumns, loadFromStorage } =
  columnsSlice.actions;
export default columnsSlice.reducer;
