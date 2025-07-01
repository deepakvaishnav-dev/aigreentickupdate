import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AiGreenTickApi from '@/services/api'

/* ---------- Types ---------- */

export interface Template {
  id?: number;
  name: string;
  category: string;
  status: string;
  language: string;
  lastUpdated?: string;
}

interface TemplatesState {
  list: Template[];
  loading: boolean;
  error: string | null;
}

/* ---------- Async Thunks ---------- */

// 1️⃣ Fetch all templates
export const fetchTemplates = createAsyncThunk<Template[]>(
  'templates/fetchAll',
  async (_, thunkAPI) => {
    try {
      const data = await AiGreenTickApi.templates.fetchAll(); // ← तुम्हारा API call
      return data as Template[];
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.error || err.message
      );
    }
  }
);


export const createTemplate = createAsyncThunk<Template, Partial<Template>>(
  'templates/create',
  async (body, thunkAPI) => {
    try {
      const data = await AiGreenTickApi.templates.create(body);
      return data as Template;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.error || err.message
      );
    }
  }
);


export const updateTemplate = createAsyncThunk<
  Template,
  { id: number; body: Partial<Template> }
>('templates/update', async ({ id, body }, thunkAPI) => {
  try {
    const data = await AiGreenTickApi.templates.update(id, body);
    return data as Template;
  } catch (err: any) {
    return thunkAPI.rejectWithValue(err?.response?.data?.error || err.message);
  }
});


export const deleteTemplate = createAsyncThunk<number, number>(
  'templates/delete',
  async (id, thunkAPI) => {
    try {
      await AiGreenTickApi.templates.delete(id);
      return id;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.error || err.message
      );
    }
  }
);

/* ---------- Slice ---------- */

const initialState: TemplatesState = {
  list: [],
  loading: false,
  error: null,
};

const templatesSlice = createSlice({
  name: 'templates',
  initialState,
  reducers: {

    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetch
    builder
      .addCase(fetchTemplates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

   
    builder
      .addCase(createTemplate.fulfilled, (state, action) => {
        state.list.unshift(action.payload); // newest on top
      })
      .addCase(createTemplate.rejected, (state, action) => {
        state.error = action.payload as string;
      });

 
    builder
      .addCase(updateTemplate.fulfilled, (state, action) => {
        const idx = state.list.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateTemplate.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    
    builder
      .addCase(deleteTemplate.fulfilled, (state, action) => {
        state.list = state.list.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteTemplate.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = templatesSlice.actions;
export default templatesSlice.reducer;
