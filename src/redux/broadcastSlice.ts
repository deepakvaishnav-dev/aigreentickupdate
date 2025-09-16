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

// Types for carousel broadcast
export interface CarouselCard {
  id: string;
  body: string;
  image_url?: string;
  video_url?: string;
  card_index: number;
  buttons: CarouselButton[];
}

export interface CarouselButton {
  id: string;
  type: 'URL' | 'PHONE_NUMBER' | 'QUICK_REPLY';
  text: string;
  url?: string;
  phone_number?: string;
}

export interface CarouselBroadcastPayload {
  template_id: string;
  type_msg: string;
  country_id: number;
  camp_name: string;
  mobile_numbers: string[];
  is_media: boolean;
  media_type: string;
  carousel_cards: CarouselCard[];
  schedule_date: string;
  variables: string;
}

// Types for CSV broadcast
export interface CSVVariable {
  variable: string;
  value?: number | string;
}

export interface CSVMobileVariable {
  mobile: number;
  variable: CSVVariable[];
}

export interface CSVBroadcastPayload {
  template_id: string;
  col_name: string;
  country_id: number;
  camp_name: string;
  is_media: boolean;
  media_type: string;
  media_url: string;
  mobile_numbers: number[];
  schedule_date: string;
  variables: (CSVMobileVariable | { variable: CSVVariable[] })[];
}

export interface BroadcastResponse {
  success: boolean;
  message: string;
  data?: any;
  campaign_id?: number;
  delivery_status?: string;
}

export interface CarouselBroadcastResponse {
  success: boolean;
  message: string;
  data?: any;
  campaign_id?: number;
  delivery_status?: string;
}

export interface CSVBroadcastResponse {
  success: string;
}

interface BroadcastState {
  loading: boolean;
  error: string | null;
  success: boolean;
  lastCampaign: BroadcastResponse | null;
  campaignHistory: BroadcastResponse[];
  // CSV broadcast specific state
  csvLoading: boolean;
  csvError: string | null;
  csvSuccess: boolean;
  lastCSVCampaign: CSVBroadcastResponse | null;
  // Carousel broadcast specific state
  carouselLoading: boolean;
  carouselError: string | null;
  carouselSuccess: boolean;
  lastCarouselCampaign: CarouselBroadcastResponse | null;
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

/**
 * Send carousel broadcast campaign
 */
export const sendCarouselBroadcast = createAsyncThunk<
  CarouselBroadcastResponse,
  CarouselBroadcastPayload
>('broadcast/sendCarousel', async (campaignData, thunkAPI) => {
  try {
    console.log('Sending carousel broadcast campaign:', campaignData);
    const data = await AiGreenTickApi.broadcast.sendCarousel(campaignData);
    console.log('Carousel Broadcast API Response:', data);
    return data as CarouselBroadcastResponse;
  } catch (err: any) {
    console.error('Carousel Broadcast API Error:', err);
    return thunkAPI.rejectWithValue(
      err?.response?.data?.message ||
        err?.response?.data?.error ||
        err.message ||
        'Failed to send carousel broadcast campaign'
    );
  }
});

/**
 * Send CSV broadcast campaign
 */
export const sendCSVBroadcast = createAsyncThunk<
  CSVBroadcastResponse,
  CSVBroadcastPayload
>('broadcast/sendCSV', async (campaignData, thunkAPI) => {
  try {
    console.log('Sending CSV broadcast campaign:', campaignData);
    const data = await AiGreenTickApi.broadcast.sendCSVCampaign(campaignData);
    console.log('CSV Broadcast API Response:', data);
    return data as CSVBroadcastResponse;
  } catch (err: any) {
    console.error('CSV Broadcast API Error:', err);
    return thunkAPI.rejectWithValue(
      err?.response?.data?.message ||
        err?.response?.data?.error ||
        err.message ||
        'Failed to send CSV broadcast campaign'
    );
  }
});

const initialState: BroadcastState = {
  loading: false,
  error: null,
  success: false,
  lastCampaign: null,
  campaignHistory: [],
  // CSV broadcast initial state
  csvLoading: false,
  csvError: null,
  csvSuccess: false,
  lastCSVCampaign: null,
  // Carousel broadcast initial state
  carouselLoading: false,
  carouselError: null,
  carouselSuccess: false,
  lastCarouselCampaign: null,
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
    clearCSVError(state) {
      state.csvError = null;
    },
    clearCSVSuccess(state) {
      state.csvSuccess = false;
    },
    clearCarouselError(state) {
      state.carouselError = null;
    },
    clearCarouselSuccess(state) {
      state.carouselSuccess = false;
    },
    resetBroadcast(state) {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.lastCampaign = null;
    },
    resetCSVBroadcast(state) {
      state.csvLoading = false;
      state.csvError = null;
      state.csvSuccess = false;
      state.lastCSVCampaign = null;
    },
    resetCarouselBroadcast(state) {
      state.carouselLoading = false;
      state.carouselError = null;
      state.carouselSuccess = false;
      state.lastCarouselCampaign = null;
    },
    clearHistory(state) {
      state.campaignHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Regular broadcast cases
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
        state.campaignHistory.unshift(action.payload);
        console.log('Broadcast campaign sent successfully:', action.payload);
      })
      .addCase(sendBroadcast.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
        console.error('Failed to send broadcast campaign:', action.payload);
      })

      // Carousel broadcast cases
      .addCase(sendCarouselBroadcast.pending, (state) => {
        state.carouselLoading = true;
        state.carouselError = null;
        state.carouselSuccess = false;
      })
      .addCase(sendCarouselBroadcast.fulfilled, (state, action) => {
        state.carouselLoading = false;
        state.carouselError = null;
        state.carouselSuccess = true;
        state.lastCarouselCampaign = action.payload;
        console.log(
          'Carousel broadcast campaign sent successfully:',
          action.payload
        );
      })
      .addCase(sendCarouselBroadcast.rejected, (state, action) => {
        state.carouselLoading = false;
        state.carouselError = action.payload as string;
        state.carouselSuccess = false;
        console.error(
          'Failed to send carousel broadcast campaign:',
          action.payload
        );
      })

      // CSV broadcast cases
      .addCase(sendCSVBroadcast.pending, (state) => {
        state.csvLoading = true;
        state.csvError = null;
        state.csvSuccess = false;
      })
      .addCase(sendCSVBroadcast.fulfilled, (state, action) => {
        state.csvLoading = false;
        state.csvError = null;
        state.csvSuccess = true;
        state.lastCSVCampaign = action.payload;
        console.log(
          'CSV Broadcast campaign sent successfully:',
          action.payload
        );
      })
      .addCase(sendCSVBroadcast.rejected, (state, action) => {
        state.csvLoading = false;
        state.csvError = action.payload as string;
        state.csvSuccess = false;
        console.error('Failed to send CSV broadcast campaign:', action.payload);
      });
  },
});

export const {
  clearError,
  clearSuccess,
  clearCSVError,
  clearCSVSuccess,
  clearCarouselError,
  clearCarouselSuccess,
  resetBroadcast,
  resetCSVBroadcast,
  resetCarouselBroadcast,
  clearHistory,
} = broadcastSlice.actions;

// Regular broadcast selectors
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

// Carousel broadcast selectors
export const selectCarouselBroadcastLoading = (state: {
  broadcast: BroadcastState;
}) => state.broadcast.carouselLoading;

export const selectCarouselBroadcastError = (state: {
  broadcast: BroadcastState;
}) => state.broadcast.carouselError;

export const selectCarouselBroadcastSuccess = (state: {
  broadcast: BroadcastState;
}) => state.broadcast.carouselSuccess;

export const selectLastCarouselCampaign = (state: {
  broadcast: BroadcastState;
}) => state.broadcast.lastCarouselCampaign;

// CSV broadcast selectors
export const selectCSVBroadcastLoading = (state: {
  broadcast: BroadcastState;
}) => state.broadcast.csvLoading;

export const selectCSVBroadcastError = (state: { broadcast: BroadcastState }) =>
  state.broadcast.csvError;

export const selectCSVBroadcastSuccess = (state: {
  broadcast: BroadcastState;
}) => state.broadcast.csvSuccess;

export const selectLastCSVCampaign = (state: { broadcast: BroadcastState }) =>
  state.broadcast.lastCSVCampaign;

export default broadcastSlice.reducer;
