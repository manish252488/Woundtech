import { createSlice } from "@reduxjs/toolkit";

export type ScheduleViewMode = "simple" | "calendar";

interface SchedulerState {
  viewMode: ScheduleViewMode;
  selectedDate: string | null; // YYYY-MM-DD
  selectedTimeslot: string | null; // ISO string or "HH:mm"
  completeVisitId: string | null;
}

const initialState: SchedulerState = {
  viewMode: "simple",
  selectedDate: null,
  selectedTimeslot: null,
  completeVisitId: null,
};

export const schedulerSlice = createSlice({
  name: "scheduler",
  initialState,
  reducers: {
    setViewMode: (state, action: { payload: ScheduleViewMode }) => {
      state.viewMode = action.payload;
    },
    setSelectedDate: (state, action: { payload: string | null }) => {
      state.selectedDate = action.payload;
      state.selectedTimeslot = null;
    },
    setSelectedTimeslot: (state, action: { payload: string | null }) => {
      state.selectedTimeslot = action.payload;
    },
    openCompleteVisit: (state, action: { payload: string }) => {
      state.completeVisitId = action.payload;
    },
    closeCompleteVisit: (state) => {
      state.completeVisitId = null;
    },
  },
});

export const {
  setViewMode,
  setSelectedDate,
  setSelectedTimeslot,
  openCompleteVisit,
  closeCompleteVisit,
} = schedulerSlice.actions;
