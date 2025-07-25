import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AiGreenTickApi from '@/services/api';

export interface TemplateComponent {
  id: number;
  template_id: number;
  type: string;
  format: string | null;
  text: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  buttons: Array<{
    id: number;
    template_id: number;
    component_id: number;
    type: string;
    number?: string;
    text: string;
    url?: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
  }>;
  body_text: any[];
}

export interface Template {
  id: number;
  user_id: number;
  name: string;
  previous_category: string | null;
  language: string;
  status: string;
  category: string;
  wa_id: string;
  payload: string | null;
  response: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  components: TemplateComponent[];
}

interface TemplatesResponse {
  current_page: number;
  data: Template[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

interface TemplatesState {
  list: Template[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
  hasMorePages: boolean;
  // Added for individual template operations
  selectedTemplate: Template | null;
  selectedTemplateLoading: boolean;
}

/* ---------- Async Thunks ---------- */
export const fetchTemplates = createAsyncThunk<TemplatesResponse>(
  'templates/fetchAll',
  async (_, thunkAPI) => {
    try {
      const data = await AiGreenTickApi.templates.fetchAll();
      console.log('Templates API Response:', data); // Debug log
      return data as TemplatesResponse;
    } catch (err: any) {
      console.error('Templates API Error:', err); // Debug log
      return thunkAPI.rejectWithValue(
        err?.response?.data?.error || err.message || 'Failed to fetch templates'
      );
    }
  }
);

export const fetchTemplatesByPage = createAsyncThunk<TemplatesResponse, number>(
  'templates/fetchByPage',
  async (page, thunkAPI) => {
    try {
      const data = await AiGreenTickApi.templates.fetchByPage(page);
      return data as TemplatesResponse;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.error || err.message || 'Failed to fetch templates'
      );
    }
  }
);

export const fetchTemplateById = createAsyncThunk<Template, number>(
  'templates/fetchById',
  async (id, thunkAPI) => {
    try {
      const data = await AiGreenTickApi.templates.fetchById(id);
      console.log('Template by ID API Response:', data); // Debug log
      return data as Template;
    } catch (err: any) {
      console.error('Template by ID API Error:', err); // Debug log
      return thunkAPI.rejectWithValue(
        err?.response?.data?.error || err.message || 'Failed to fetch template'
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
        err?.response?.data?.error || err.message || 'Failed to create template'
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
    return thunkAPI.rejectWithValue(
      err?.response?.data?.error || err.message || 'Failed to update template'
    );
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
        err?.response?.data?.error || err.message || 'Failed to delete template'
      );
    }
  }
);

const initialState: TemplatesState = {
  list: [],
  loading: false,
  error: null,
  currentPage: 1,
  lastPage: 1,
  total: 0,
  perPage: 10,
  hasMorePages: false,
  selectedTemplate: null,
  selectedTemplateLoading: false,
};

const templatesSlice = createSlice({
  name: 'templates',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    resetTemplates(state) {
      state.list = [];
      state.currentPage = 1;
      state.lastPage = 1;
      state.total = 0;
      state.hasMorePages = false;
      state.error = null;
    },
    clearSelectedTemplate(state) {
      state.selectedTemplate = null;
      state.selectedTemplateLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchTemplates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const response = action.payload;
        console.log(response.data.data);
        state.list = response.data.data || [];
        state.currentPage = response.current_page || 1;
        state.lastPage = response.last_page || 1;
        state.total = response.total || 0;
        state.perPage = response.per_page || 10;
        state.hasMorePages =
          (response.current_page || 1) < (response.last_page || 1);

        console.log('Templates loaded:', {
          total: state.total,
          templates: state.list.length,
          currentPage: state.currentPage,
          lastPage: state.lastPage,
        });
      })
      .addCase(fetchTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        console.error('Failed to fetch templates:', action.payload);
      })

      .addCase(fetchTemplatesByPage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTemplatesByPage.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const response = action.payload;
        state.list = response.data || [];
        state.currentPage = response.current_page || 1;
        state.lastPage = response.last_page || 1;
        state.total = response.total || 0;
        state.perPage = response.per_page || 10;
        state.hasMorePages =
          (response.current_page || 1) < (response.last_page || 1);
      })
      .addCase(fetchTemplatesByPage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchTemplateById.pending, (state) => {
        state.selectedTemplateLoading = true;
        state.error = null;
      })
      .addCase(fetchTemplateById.fulfilled, (state, action) => {
        state.selectedTemplateLoading = false;
        state.error = null;
        console.log(action.payload)
        state.selectedTemplate = action.payload;

        // Optionally update the template in the list if it exists
        const idx = state.list.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }

        console.log('Template fetched by ID:', action.payload);
      })
      .addCase(fetchTemplateById.rejected, (state, action) => {
        state.selectedTemplateLoading = false;
        state.error = action.payload as string;
        console.error('Failed to fetch template by ID:', action.payload);
      })

      .addCase(createTemplate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTemplate.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload); // Add to beginning
        state.total += 1;
      })
      .addCase(createTemplate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateTemplate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTemplate.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.list.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateTemplate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(deleteTemplate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTemplate.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((t) => t.id !== action.payload);
        state.total = Math.max(0, state.total - 1);
      })
      .addCase(deleteTemplate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetTemplates, clearSelectedTemplate } =
  templatesSlice.actions;

export const selectTemplates = (state: { templates: TemplatesState }) =>
  state.templates.list;
export const selectTemplatesLoading = (state: { templates: TemplatesState }) =>
  state.templates.loading;
export const selectTemplatesError = (state: { templates: TemplatesState }) =>
  state.templates.error;
export const selectTemplatesTotal = (state: { templates: TemplatesState }) =>
  state.templates.total;
export const selectTemplatesPagination = (state: {
  templates: TemplatesState;
}) => ({
  currentPage: state.templates.currentPage,
  lastPage: state.templates.lastPage,
  total: state.templates.total,
  perPage: state.templates.perPage,
  hasMorePages: state.templates.hasMorePages,
});


export const selectSelectedTemplate = (state: { templates: TemplatesState }) =>
  state.templates.selectedTemplate;

export const selectSelectedTemplateLoading = (state: {
  templates: TemplatesState;
}) => state.templates.selectedTemplateLoading;

export default templatesSlice.reducer;
