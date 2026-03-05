import { configureStore } from "@reduxjs/toolkit";
import { schedulerSlice } from "./schedulerSlice";

export const store = configureStore({
  reducer: {
    scheduler: schedulerSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
