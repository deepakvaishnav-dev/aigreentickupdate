import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AiGreenTickApi from '@/services/api';

// Types for broadcast
export interface BroadcastPayload {
  template_id: string;
  country_id: number;
  camp_name: string;
  mobile_numbers: string[];
  is_media: boolean;
  media_type: string;
  media_url: string;
  schedule_date: string;
  variables: string;
}

export interface BroadcastResponse {
  success: boolean;
  message: string;
  data?: any;
  campaign_id?: number;
  delivery_status?: string;
}

interface BroadcastState {
  loading: boolean;
  error: string | null;
  success: boolean;
  lastCampaign: BroadcastResponse | null;
  campaignHistory: BroadcastResponse[];
}

/* ---------- Async Thunks ---------- */

/**
 * Send broadcast campaign
 */
export const sendBroadcast = createAsyncThunk<
  BroadcastResponse,
  BroadcastPayload
>('broadcast/send', async (campaignData, thunkAPI) => {
  try {
    console.log('Sending broadcast campaign:', campaignData);
    const data = await AiGreenTickApi.broadcast.send(campaignData);
    console.log('Broadcast API Response:', data);
    return data as BroadcastResponse;
  } catch (err: any) {
    console.error('Broadcast API Error:', err);
    return thunkAPI.rejectWithValue(
      err?.response?.data?.message ||
        err?.response?.data?.error ||
        err.message ||
        'Failed to send broadcast campaign'
    );
  }
});

const initialState: BroadcastState = {
  loading: false,
  error: null,
  success: false,
  lastCampaign: null,
  campaignHistory: [],
};

const broadcastSlice = createSlice({
  name: 'broadcast',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearSuccess(state) {
      state.success = false;
    },
    resetBroadcast(state) {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.lastCampaign = null;
    },
    clearHistory(state) {
      state.campaignHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Send Broadcast Campaign
      .addCase(sendBroadcast.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(sendBroadcast.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = true;
        state.lastCampaign = action.payload;

        // Add to campaign history
        state.campaignHistory.unshift(action.payload);

        console.log('Broadcast campaign sent successfully:', action.payload);
      })
      .addCase(sendBroadcast.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
        console.error('Failed to send broadcast campaign:', action.payload);
      });
  },
});

export const { clearError, clearSuccess, resetBroadcast, clearHistory } =
  broadcastSlice.actions;

// Selectors
export const selectBroadcastLoading = (state: { broadcast: BroadcastState }) =>
  state.broadcast.loading;

export const selectBroadcastError = (state: { broadcast: BroadcastState }) =>
  state.broadcast.error;

export const selectBroadcastSuccess = (state: { broadcast: BroadcastState }) =>
  state.broadcast.success;

export const selectLastCampaign = (state: { broadcast: BroadcastState }) =>
  state.broadcast.lastCampaign;

export const selectCampaignHistory = (state: { broadcast: BroadcastState }) =>
  state.broadcast.campaignHistory;

export default broadcastSlice.reducer;
