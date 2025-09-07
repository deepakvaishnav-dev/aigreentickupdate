import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from './store';
import {
  AiGreenTickApi,
  Template,
  TemplateLibraryResponse,
  CreateTemplateRequest,
  CreateTemplateResponse,
  TemplateButton,
} from '@/services/api';

interface TemplateLibraryState {
  templates: Template[];
  selectedTemplate: Template | null;
  featuredTemplates: Template[];
  filterOptions: {
    topics: Array<{ value: string; label: string }>;
    industries: Array<{ value: string; label: string }>;
    usecases: Array<{ value: string; label: string }>;
    languages: Array<{ value: string; label: string }>;
  } | null;
  loading: boolean;
  creating: boolean;
  fetchingById: boolean;
  fetchingFeatured: boolean;
  fetchingFilterOptions: boolean;
  searching: boolean;
  previewing: boolean;
  fetchingAnalytics: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasMore: boolean;
    perPage: number;
  };
  filters: {
    search: string;
    topic: string;
    industry: string;
    usecase: string;
    language: string;
  };
  searchResults: Template[];
  templatePreview: {
    rendered_header?: string;
    rendered_body: string;
    rendered_buttons?: TemplateButton[];
  } | null;
  templateAnalytics: {
    usage_count: number;
    success_rate: number;
    industries: Array<{ name: string; count: number }>;
    regions: Array<{ name: string; count: number }>;
  } | null;
}

const initialState: TemplateLibraryState = {
  templates: [],
  selectedTemplate: null,
  featuredTemplates: [],
  filterOptions: null,
  loading: false,
  creating: false,
  fetchingById: false,
  fetchingFeatured: false,
  fetchingFilterOptions: false,
  searching: false,
  previewing: false,
  fetchingAnalytics: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasMore: false,
    perPage: 20,
  },
  filters: {
    search: '',
    topic: '',
    industry: '',
    usecase: '',
    language: '',
  },
  searchResults: [],
  templatePreview: null,
  templateAnalytics: null,
};

/**
 * Fetch all templates with optional filtering
 */
export const fetchTemplates = createAsyncThunk(
  'templateLibrary/fetchTemplates',
  async (
    params: {
      search?: string;
      topic?: string;
      industry?: string;
      usecase?: string;
      language?: string;
      page?: number;
      per_page?: number;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.fetchAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch templates'
      );
    }
  }
);

/**
 * Fetch a specific template by ID
 */
export const fetchTemplateById = createAsyncThunk(
  'templateLibrary/fetchTemplateById',
  async (templateId: string, { rejectWithValue }) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.fetchById(
        templateId
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch template'
      );
    }
  }
);

/**
 * Create a template from library template
 */
export const createTemplateFromLibrary = createAsyncThunk(
  'templateLibrary/createTemplateFromLibrary',
  async (templateData: CreateTemplateRequest, { rejectWithValue }) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.create(
        templateData
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to create template'
      );
    }
  }
);

/**
 * Get available filter options
 */
export const fetchFilterOptions = createAsyncThunk(
  'templateLibrary/fetchFilterOptions',
  async (_, { rejectWithValue }) => {
    try {
      const response =
        await AiGreenTickApi.templateLibraryAPI.getFilterOptions();
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch filter options'
      );
    }
  }
);

/**
 * Search templates with advanced filters
 */
export const searchTemplates = createAsyncThunk(
  'templateLibrary/searchTemplates',
  async (
    params: {
      query: string;
      filters?: {
        topic?: string[];
        industry?: string[];
        usecase?: string[];
        language?: string[];
        category?: string[];
      };
      page?: number;
      per_page?: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.search(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to search templates'
      );
    }
  }
);

/**
 * Get featured/popular templates
 */
export const fetchFeaturedTemplates = createAsyncThunk(
  'templateLibrary/fetchFeaturedTemplates',
  async (
    params: {
      limit?: number;
      industry?: string;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.getFeatured(
        params
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch featured templates'
      );
    }
  }
);

/**
 * Get template usage analytics
 */
export const fetchTemplateAnalytics = createAsyncThunk(
  'templateLibrary/fetchTemplateAnalytics',
  async (templateId: string, { rejectWithValue }) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.getAnalytics(
        templateId
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch template analytics'
      );
    }
  }
);

/**
 * Preview template with sample data
 */
export const previewTemplate = createAsyncThunk(
  'templateLibrary/previewTemplate',
  async (
    {
      templateId,
      sampleData,
    }: {
      templateId: string;
      sampleData?: Record<string, string>;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await AiGreenTickApi.templateLibraryAPI.preview(
        templateId,
        sampleData
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to preview template'
      );
    }
  }
);

const templateLibrarySlice = createSlice({
  name: 'templateLibrary',
  initialState,
  reducers: {
    setSelectedTemplate: (state, action: PayloadAction<Template | null>) => {
      state.selectedTemplate = action.payload;
    },

    clearSelectedTemplate: (state) => {
      state.selectedTemplate = null;
    },

    setFilters: (
      state,
      action: PayloadAction<{
        search?: string;
        topic?: string;
        industry?: string;
        usecase?: string;
        language?: string;
      }>
    ) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    clearFilters: (state) => {
      state.filters = {
        search: '',
        topic: '',
        industry: '',
        usecase: '',
        language: '',
      };
    },

    clearSearchResults: (state) => {
      state.searchResults = [];
    },

    clearTemplatePreview: (state) => {
      state.templatePreview = null;
    },

    clearTemplateAnalytics: (state) => {
      state.templateAnalytics = null;
    },

    clearError: (state) => {
      state.error = null;
    },

    resetTemplateLibraryState: (state) => {
      return initialState;
    },

    setPagination: (
      state,
      action: PayloadAction<{
        currentPage?: number;
        perPage?: number;
      }>
    ) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    // Fetch Templates
    builder
      .addCase(fetchTemplates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.templates = action.payload.data || [];
        state.pagination = {
          currentPage: action.payload.meta?.page || 1,
          totalPages: action.payload.meta?.total_pages || 1,
          totalItems: action.payload.meta?.total || 0,
          hasMore:
            (action.payload.meta?.page || 1) <
            (action.payload.meta?.total_pages || 1),
          perPage: action.payload.meta?.per_page || 20,
        };
      })
      .addCase(fetchTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Template By ID
    builder
      .addCase(fetchTemplateById.pending, (state) => {
        state.fetchingById = true;
        state.error = null;
      })
      .addCase(fetchTemplateById.fulfilled, (state, action) => {
        state.fetchingById = false;
        state.selectedTemplate = action.payload;

        // Update template in the list if it exists
        const index = state.templates.findIndex(
          (template) => template.id === action.payload.id
        );
        if (index !== -1) {
          state.templates[index] = action.payload;
        }
      })
      .addCase(fetchTemplateById.rejected, (state, action) => {
        state.fetchingById = false;
        state.error = action.payload as string;
      });

    // Create Template From Library
    builder
      .addCase(createTemplateFromLibrary.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createTemplateFromLibrary.fulfilled, (state, action) => {
        state.creating = false;
        // Template creation successful - could add to a separate created templates list
      })
      .addCase(createTemplateFromLibrary.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload as string;
      });

    // Fetch Filter Options
    builder
      .addCase(fetchFilterOptions.pending, (state) => {
        state.fetchingFilterOptions = true;
        state.error = null;
      })
      .addCase(fetchFilterOptions.fulfilled, (state, action) => {
        state.fetchingFilterOptions = false;
        state.filterOptions = action.payload;
      })
      .addCase(fetchFilterOptions.rejected, (state, action) => {
        state.fetchingFilterOptions = false;
        state.error = action.payload as string;
      });

    // Search Templates
    builder
      .addCase(searchTemplates.pending, (state) => {
        state.searching = true;
        state.error = null;
      })
      .addCase(searchTemplates.fulfilled, (state, action) => {
        state.searching = false;
        state.searchResults = action.payload.data || [];
      })
      .addCase(searchTemplates.rejected, (state, action) => {
        state.searching = false;
        state.error = action.payload as string;
      });

    // Fetch Featured Templates
    builder
      .addCase(fetchFeaturedTemplates.pending, (state) => {
        state.fetchingFeatured = true;
        state.error = null;
      })
      .addCase(fetchFeaturedTemplates.fulfilled, (state, action) => {
        state.fetchingFeatured = false;
        state.featuredTemplates = action.payload;
      })
      .addCase(fetchFeaturedTemplates.rejected, (state, action) => {
        state.fetchingFeatured = false;
        state.error = action.payload as string;
      });

    // Fetch Template Analytics
    builder
      .addCase(fetchTemplateAnalytics.pending, (state) => {
        state.fetchingAnalytics = true;
        state.error = null;
      })
      .addCase(fetchTemplateAnalytics.fulfilled, (state, action) => {
        state.fetchingAnalytics = false;
        state.templateAnalytics = action.payload;
      })
      .addCase(fetchTemplateAnalytics.rejected, (state, action) => {
        state.fetchingAnalytics = false;
        state.error = action.payload as string;
      });

    // Preview Template
    builder
      .addCase(previewTemplate.pending, (state) => {
        state.previewing = true;
        state.error = null;
      })
      .addCase(previewTemplate.fulfilled, (state, action) => {
        state.previewing = false;
        state.templatePreview = action.payload;
      })
      .addCase(previewTemplate.rejected, (state, action) => {
        state.previewing = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSelectedTemplate,
  clearSelectedTemplate,
  setFilters,
  clearFilters,
  clearSearchResults,
  clearTemplatePreview,
  clearTemplateAnalytics,
  clearError,
  resetTemplateLibraryState,
  setPagination,
} = templateLibrarySlice.actions;

// Selectors
export const selectTemplates = (state: RootState) =>
  state.templateLibrary.templates;
export const selectSelectedTemplate = (state: RootState) =>
  state.templateLibrary.selectedTemplate;
export const selectFeaturedTemplates = (state: RootState) =>
  state.templateLibrary.featuredTemplates;
export const selectFilterOptions = (state: RootState) =>
  state.templateLibrary.filterOptions;
export const selectTemplateLibraryLoading = (state: RootState) =>
  state.templateLibrary.loading;
export const selectTemplateLibraryCreating = (state: RootState) =>
  state.templateLibrary.creating;
export const selectTemplateLibraryFetchingById = (state: RootState) =>
  state.templateLibrary.fetchingById;
export const selectTemplateLibraryFetchingFeatured = (state: RootState) =>
  state.templateLibrary.fetchingFeatured;
export const selectTemplateLibraryFetchingFilterOptions = (state: RootState) =>
  state.templateLibrary.fetchingFilterOptions;
export const selectTemplateLibrarySearching = (state: RootState) =>
  state.templateLibrary.searching;
export const selectTemplateLibraryPreviewing = (state: RootState) =>
  state.templateLibrary.previewing;
export const selectTemplateLibraryFetchingAnalytics = (state: RootState) =>
  state.templateLibrary.fetchingAnalytics;
export const selectTemplateLibraryError = (state: RootState) =>
  state.templateLibrary.error;
export const selectTemplateLibraryPagination = (state: RootState) =>
  state.templateLibrary.pagination;
export const selectTemplateLibraryFilters = (state: RootState) =>
  state.templateLibrary.filters;
export const selectSearchResults = (state: RootState) =>
  state.templateLibrary.searchResults;
export const selectTemplatePreview = (state: RootState) =>
  state.templateLibrary.templatePreview;
export const selectTemplateAnalytics = (state: RootState) =>
  state.templateLibrary.templateAnalytics;

// Complex selectors
export const selectTemplateById = (id: string) => (state: RootState) =>
  state.templateLibrary.templates.find((template) => template.id === id);

export const selectTemplatesByTopic = (topic: string) => (state: RootState) =>
  state.templateLibrary.templates.filter(
    (template) => template.topic === topic
  );

export const selectTemplatesByIndustry =
  (industry: string) => (state: RootState) =>
    state.templateLibrary.templates.filter((template) =>
      template.industry?.includes(industry)
    );

export const selectTemplatesByUsecase =
  (usecase: string) => (state: RootState) =>
    state.templateLibrary.templates.filter(
      (template) => template.usecase === usecase
    );

export const selectTemplatesByCategory =
  (category: string) => (state: RootState) =>
    state.templateLibrary.templates.filter(
      (template) => template.category === category
    );

export const selectApprovedTemplates = (state: RootState) =>
  state.templateLibrary.templates.filter(
    (template) => template.status === 'APPROVED'
  );

export const selectTemplatesWithButtons = (state: RootState) =>
  state.templateLibrary.templates.filter(
    (template) => template.buttons && template.buttons.length > 0
  );

export default templateLibrarySlice.reducer;
