import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type SortDirection = "asc" | "desc";
type SortState = { key: string; direction: SortDirection };

type UiState = {
  sort: SortState;
  search: string;
  page: number;
};

const initialState: UiState = {
  sort: { key: "name", direction: "asc" },
  search: "",
  page: 0,
};

const tableUiSlice = createSlice({
  name: "tableUi",
  initialState,
  reducers: {
    setSort: (state, action: PayloadAction<SortState>) => {
      state.sort = action.payload;
      state.page = 0;
    },
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
      state.page = 0;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
  },
});

export const { setSort, setSearch, setPage } = tableUiSlice.actions;
export default tableUiSlice.reducer;
