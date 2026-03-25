import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WalkState, Coordinate } from '../types';

const initialState: WalkState = {
  isWalking: false,
  isPaused: false,
  currentWalk: {
    id: null,
    startTime: null,
    coordinates: [],
    distance: 0,
    duration: 0,
    pausedDuration: 0,
    pauseStartTime: null,
    currentSpeed: 0,
  },
};

const walkSlice = createSlice({
  name: 'walk',
  initialState,
  reducers: {
    startWalk(state, action: PayloadAction<{ id: string; startTime: number }>) {
      state.isWalking = true;
      state.isPaused = false;
      state.currentWalk = {
        id: action.payload.id,
        startTime: action.payload.startTime,
        coordinates: [],
        distance: 0,
        duration: 0,
        pausedDuration: 0,
        pauseStartTime: null,
        currentSpeed: 0,
      };
    },
    pauseWalk(state, action: PayloadAction<number>) {
      if (state.isWalking && !state.isPaused) {
        state.isPaused = true;
        state.currentWalk.pauseStartTime = action.payload;
      }
    },
    resumeWalk(state, action: PayloadAction<number>) {
      if (state.isWalking && state.isPaused && state.currentWalk.pauseStartTime !== null) {
        const pausedMs = action.payload - state.currentWalk.pauseStartTime;
        state.currentWalk.pausedDuration += Math.floor(pausedMs / 1000);
        state.currentWalk.pauseStartTime = null;
        state.isPaused = false;
      }
    },
    addCoordinate(
      state,
      action: PayloadAction<{ coordinate: Coordinate; distance: number; speed: number }>
    ) {
      if (state.isWalking && !state.isPaused) {
        state.currentWalk.coordinates.push(action.payload.coordinate);
        state.currentWalk.distance = action.payload.distance;
        state.currentWalk.currentSpeed = action.payload.speed;
      }
    },
    updateDuration(state, action: PayloadAction<number>) {
      state.currentWalk.duration = action.payload;
    },
    finishWalk(state) {
      state.isWalking = false;
      state.isPaused = false;
    },
    resetWalk(state) {
      state.isWalking = false;
      state.isPaused = false;
      state.currentWalk = {
        id: null,
        startTime: null,
        coordinates: [],
        distance: 0,
        duration: 0,
        pausedDuration: 0,
        pauseStartTime: null,
        currentSpeed: 0,
      };
    },
  },
});

export const {
  startWalk,
  pauseWalk,
  resumeWalk,
  addCoordinate,
  updateDuration,
  finishWalk,
  resetWalk,
} = walkSlice.actions;

export default walkSlice.reducer;
