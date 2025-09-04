import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AiGreenTickApi } from '@/services/api';

// Types for Notes
interface Note {
  id: number;
  chat_contact_id: string;
  note: string;
  created_at: string;
  updated_at: string;
}

interface CreateNoteRequest {
  chat_contact_id: string;
  note: string;
}

interface UpdateNoteRequest {
  id: number | string;
  note: string;
}

interface NotesState {
  notes: Note[];
  contactNotes: { [contactId: string]: Note[] }; // Store notes by contact ID
  selectedContactNotes: Note[];
  isLoading: boolean;
  error: string | null;
  isCreating: boolean;
  updatingNotes: { [noteId: string]: boolean }; // Track which notes are being updated
  deletingNotes: { [noteId: string]: boolean }; // Track which notes are being deleted
  createError: string | null;
  updateError: string | null;
  deleteError: string | null;
}

// Async Thunks

/**
 * Create a new contact note
 */
export const createNote = createAsyncThunk<
  Note,
  CreateNoteRequest,
  { rejectValue: string }
>('notes/createNote', async (noteData, { rejectWithValue }) => {
  try {
    console.log('Redux: Creating note:', noteData);
    const response = await AiGreenTickApi.contactsNotes.create(noteData);

    console.log('API Response:', response); // Debug log to see actual response structure

    // Return the actual API response data
    // Adjust these paths based on your actual API response structure
    if (response?.data) {
      return response.data; // If API returns { data: noteObject }
    }

    if (response?.note) {
      return response.note; // If API returns { note: noteObject }
    }

    // If the response itself is the note object
    if (response) {
      return response as Note;
    }

    // If we reach here, the API response doesn't contain the expected note data
    console.error('API response does not contain note data:', response);
    return rejectWithValue('API did not return note data');
  } catch (error: any) {
    console.error('Redux: Note creation error:', error);

    if (error.response) {
      console.log('Error response:', error.response);
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        error.response.statusText ||
        'Failed to create note';
      return rejectWithValue(errorMessage);
    } else if (error.request) {
      console.log('Network error:', error.request);
      return rejectWithValue('Network error. Please check your connection.');
    } else {
      console.log('General error:', error.message);
      return rejectWithValue(error.message || 'An unexpected error occurred.');
    }
  }
});

/**
 * Update an existing note
 */
export const updateNote = createAsyncThunk<
  Note,
  UpdateNoteRequest,
  { rejectValue: string }
>('notes/updateNote', async ({ id, note }, { rejectWithValue, getState }) => {
  try {
    console.log('Redux: Updating note:', id, note);
    const response = await AiGreenTickApi.contactsNotes.update(id, { note });

    if (response.status) {
      // Find the existing note and return updated version
      const state = getState() as { notes: NotesState };
      const existingNote = state.notes.notes.find((n) => n.id === Number(id));

      if (existingNote) {
        const updatedNote: Note = {
          ...existingNote,
          note,
          updated_at: new Date().toISOString(),
        };
        return updatedNote;
      } else {
        return rejectWithValue('Note not found');
      }
    } else {
      return rejectWithValue('Failed to update note');
    }
  } catch (error: any) {
    console.error('Redux: Note update error:', error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        'Failed to update note';
      return rejectWithValue(errorMessage);
    } else if (error.request) {
      return rejectWithValue('Network error. Please check your connection.');
    } else {
      return rejectWithValue(error.message || 'An unexpected error occurred.');
    }
  }
});

/**
 * Delete a note
 */
export const deleteNote = createAsyncThunk<
  number,
  number | string,
  { rejectValue: string }
>('notes/deleteNote', async (noteId, { rejectWithValue }) => {
  try {
    console.log('Redux: Deleting note:', noteId);
    const response = await AiGreenTickApi.contactsNotes.delete(noteId);

    if (response.status) {
      return Number(noteId);
    } else {
      return rejectWithValue('Failed to delete note');
    }
  } catch (error: any) {
    console.error('Redux: Note deletion error:', error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        'Failed to delete note';
      return rejectWithValue(errorMessage);
    } else if (error.request) {
      return rejectWithValue('Network error. Please check your connection.');
    } else {
      return rejectWithValue(error.message || 'An unexpected error occurred.');
    }
  }
});

/**
 * Fetch notes for a specific contact
 */
export const fetchNotesByContact = createAsyncThunk<
  Note[],
  string,
  { rejectValue: string }
>('notes/fetchNotesByContact', async (chatContactId, { rejectWithValue }) => {
  try {
    console.log('Redux: Fetching notes for contact:', chatContactId);
    const response = await AiGreenTickApi.contactsNotes.fetchByContact(
      chatContactId
    );

    if (response && Array.isArray(response.data)) {
      return response.data;
    } else if (Array.isArray(response)) {
      return response;
    } else {
      return [];
    }
  } catch (error: any) {
    console.error('Redux: Notes fetch error:', error);
    if (error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        'Failed to fetch notes';
      return rejectWithValue(errorMessage);
    } else if (error.request) {
      return rejectWithValue('Network error. Please check your connection.');
    } else {
      return rejectWithValue(error.message || 'An unexpected error occurred.');
    }
  }
});

const initialState: NotesState = {
  notes: [],
  contactNotes: {},
  selectedContactNotes: [],
  isLoading: false,
  error: null,
  isCreating: false,
  updatingNotes: {},
  deletingNotes: {},
  createError: null,
  updateError: null,
  deleteError: null,
};

// Notes Slice
const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    // Clear all errors
    clearErrors: (state) => {
      state.error = null;
      state.createError = null;
      state.updateError = null;
      state.deleteError = null;
    },

    // Clear specific error
    clearError: (
      state,
      action: PayloadAction<'create' | 'update' | 'delete' | 'fetch'>
    ) => {
      switch (action.payload) {
        case 'create':
          state.createError = null;
          break;
        case 'update':
          state.updateError = null;
          break;
        case 'delete':
          state.deleteError = null;
          break;
        case 'fetch':
          state.error = null;
          break;
      }
    },

    // Set selected contact notes
    setSelectedContactNotes: (state, action: PayloadAction<string>) => {
      const contactId = action.payload;
      state.selectedContactNotes = state.contactNotes[contactId] || [];
    },

    // Clear selected contact notes
    clearSelectedContactNotes: (state) => {
      state.selectedContactNotes = [];
    },

    // Add note locally (for optimistic updates)
    addNoteLocally: (state, action: PayloadAction<Note>) => {
      const note = action.payload;
      state.notes.push(note);

      // Add to contact-specific notes
      if (!state.contactNotes[note.chat_contact_id]) {
        state.contactNotes[note.chat_contact_id] = [];
      }
      state.contactNotes[note.chat_contact_id].push(note);

      // Update selected contact notes if it's the currently selected contact
      const isSelectedContact = state.selectedContactNotes.some(
        (n) => n.chat_contact_id === note.chat_contact_id
      );
      if (isSelectedContact || state.selectedContactNotes.length === 0) {
        state.selectedContactNotes.push(note);
      }
    },

    // Update note locally
    updateNoteLocally: (state, action: PayloadAction<Note>) => {
      const updatedNote = action.payload;

      // Update in main notes array
      const noteIndex = state.notes.findIndex((n) => n.id === updatedNote.id);
      if (noteIndex !== -1) {
        state.notes[noteIndex] = updatedNote;
      }

      // Update in contact-specific notes
      const contactNotes = state.contactNotes[updatedNote.chat_contact_id];
      if (contactNotes) {
        const contactNoteIndex = contactNotes.findIndex(
          (n) => n.id === updatedNote.id
        );
        if (contactNoteIndex !== -1) {
          contactNotes[contactNoteIndex] = updatedNote;
        }
      }

      // Update in selected contact notes
      const selectedNoteIndex = state.selectedContactNotes.findIndex(
        (n) => n.id === updatedNote.id
      );
      if (selectedNoteIndex !== -1) {
        state.selectedContactNotes[selectedNoteIndex] = updatedNote;
      }
    },

    // Remove note locally
    removeNoteLocally: (state, action: PayloadAction<number>) => {
      const noteId = action.payload;

      // Find the note to get contact ID before removing
      const noteToRemove = state.notes.find((n) => n.id === noteId);

      // Remove from main notes array
      state.notes = state.notes.filter((n) => n.id !== noteId);

      // Remove from contact-specific notes
      if (noteToRemove) {
        const contactNotes = state.contactNotes[noteToRemove.chat_contact_id];
        if (contactNotes) {
          state.contactNotes[noteToRemove.chat_contact_id] =
            contactNotes.filter((n) => n.id !== noteId);
        }
      }

      // Remove from selected contact notes
      state.selectedContactNotes = state.selectedContactNotes.filter(
        (n) => n.id !== noteId
      );
    },

    // Clear individual note loading states
    clearNoteLoadingState: (
      state,
      action: PayloadAction<{ noteId: string; operation: 'update' | 'delete' }>
    ) => {
      const { noteId, operation } = action.payload;
      if (operation === 'update') {
        delete state.updatingNotes[noteId];
      } else if (operation === 'delete') {
        delete state.deletingNotes[noteId];
      }
    },

    // Reset notes state
    resetNotes: (state) => {
      state.notes = [];
      state.contactNotes = {};
      state.selectedContactNotes = [];
      state.updatingNotes = {};
      state.deletingNotes = {};
      state.error = null;
      state.createError = null;
      state.updateError = null;
      state.deleteError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Note cases
      .addCase(createNote.pending, (state) => {
        state.isCreating = true;
        state.createError = null;
      })
      .addCase(createNote.fulfilled, (state, action) => {
        state.isCreating = false;
        state.createError = null;

        const newNote = action.payload;

        // Add to main notes array
        state.notes.push(newNote);

        // Add to contact-specific notes
        if (!state.contactNotes[newNote.chat_contact_id]) {
          state.contactNotes[newNote.chat_contact_id] = [];
        }
        state.contactNotes[newNote.chat_contact_id].push(newNote);

        // Add to selected contact notes if it's the currently selected contact
        const isCurrentContact =
          state.selectedContactNotes.length === 0 ||
          state.selectedContactNotes[0]?.chat_contact_id ===
            newNote.chat_contact_id;
        if (isCurrentContact) {
          state.selectedContactNotes.push(newNote);
        }
      })
      .addCase(createNote.rejected, (state, action) => {
        state.isCreating = false;
        state.createError = action.payload || 'Failed to create note';
      })

      // Update Note cases - Track individual note
      .addCase(updateNote.pending, (state, action) => {
        const noteId = action.meta.arg.id.toString();
        state.updatingNotes[noteId] = true;
        state.updateError = null;
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        const updatedNote = action.payload;
        const noteId = updatedNote.id.toString();

        // Clear loading for specific note
        delete state.updatingNotes[noteId];
        state.updateError = null;

        // Update in main notes array
        const noteIndex = state.notes.findIndex((n) => n.id === updatedNote.id);
        if (noteIndex !== -1) {
          state.notes[noteIndex] = updatedNote;
        }

        // Update in contact-specific notes
        const contactNotes = state.contactNotes[updatedNote.chat_contact_id];
        if (contactNotes) {
          const contactNoteIndex = contactNotes.findIndex(
            (n) => n.id === updatedNote.id
          );
          if (contactNoteIndex !== -1) {
            contactNotes[contactNoteIndex] = updatedNote;
          }
        }

        // Update in selected contact notes
        const selectedNoteIndex = state.selectedContactNotes.findIndex(
          (n) => n.id === updatedNote.id
        );
        if (selectedNoteIndex !== -1) {
          state.selectedContactNotes[selectedNoteIndex] = updatedNote;
        }
      })
      .addCase(updateNote.rejected, (state, action) => {
        const noteId = action.meta.arg.id.toString();
        delete state.updatingNotes[noteId];
        state.updateError = action.payload || 'Failed to update note';
      })

      // Delete Note cases - Track individual note
      .addCase(deleteNote.pending, (state, action) => {
        const noteId = action.meta.arg.toString();
        state.deletingNotes[noteId] = true;
        state.deleteError = null;
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        const deletedNoteId = action.payload;
        const noteIdStr = deletedNoteId.toString();

        // Clear loading for specific note
        delete state.deletingNotes[noteIdStr];
        state.deleteError = null;

        // Find the note to get contact ID before removing
        const noteToRemove = state.notes.find((n) => n.id === deletedNoteId);

        // Remove from main notes array
        state.notes = state.notes.filter((n) => n.id !== deletedNoteId);

        // Remove from contact-specific notes
        if (noteToRemove) {
          const contactNotes = state.contactNotes[noteToRemove.chat_contact_id];
          if (contactNotes) {
            state.contactNotes[noteToRemove.chat_contact_id] =
              contactNotes.filter((n) => n.id !== deletedNoteId);
          }
        }

        // Remove from selected contact notes
        state.selectedContactNotes = state.selectedContactNotes.filter(
          (n) => n.id !== deletedNoteId
        );
      })
      .addCase(deleteNote.rejected, (state, action) => {
        const noteId = action.meta.arg.toString();
        delete state.deletingNotes[noteId];
        state.deleteError = action.payload || 'Failed to delete note';
      })

      // Fetch Notes by Contact cases
      .addCase(fetchNotesByContact.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotesByContact.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;

        const notes = action.payload;
        const contactId = notes.length > 0 ? notes[0].chat_contact_id : '';

        if (contactId) {
          // Store notes for this contact
          state.contactNotes[contactId] = notes;

          // Update selected contact notes
          state.selectedContactNotes = notes;

          // Add to main notes array (avoiding duplicates)
          notes.forEach((note) => {
            const existingIndex = state.notes.findIndex(
              (n) => n.id === note.id
            );
            if (existingIndex === -1) {
              state.notes.push(note);
            } else {
              state.notes[existingIndex] = note;
            }
          });
        }
      })
      .addCase(fetchNotesByContact.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to fetch notes';
      });
  },
});

// Export actions
export const {
  clearErrors,
  clearError,
  setSelectedContactNotes,
  clearSelectedContactNotes,
  addNoteLocally,
  updateNoteLocally,
  removeNoteLocally,
  clearNoteLoadingState,
  resetNotes,
} = notesSlice.actions;

// Selectors
export const selectNotes = (state: { notes: NotesState }) => state.notes;
export const selectAllNotes = (state: { notes: NotesState }) =>
  state.notes.notes;
export const selectSelectedContactNotes = (state: { notes: NotesState }) =>
  state.notes.selectedContactNotes;
export const selectNotesByContact =
  (contactId: string) => (state: { notes: NotesState }) =>
    state.notes.contactNotes[contactId] || [];
export const selectNotesLoading = (state: { notes: NotesState }) =>
  state.notes.isLoading;
export const selectNotesError = (state: { notes: NotesState }) =>
  state.notes.error;
export const selectIsCreatingNote = (state: { notes: NotesState }) =>
  state.notes.isCreating;

// Individual note loading selectors
export const selectIsUpdatingNote =
  (noteId: string | number) => (state: { notes: NotesState }) =>
    state.notes.updatingNotes[noteId?.toString()] || false;

export const selectIsDeletingNote =
  (noteId: string | number) => (state: { notes: NotesState }) =>
    state.notes.deletingNotes[noteId.toString()] || false;

export const selectCreateNoteError = (state: { notes: NotesState }) =>
  state.notes.createError;
export const selectUpdateNoteError = (state: { notes: NotesState }) =>
  state.notes.updateError;
export const selectDeleteNoteError = (state: { notes: NotesState }) =>
  state.notes.deleteError;

// Advanced selectors
export const selectNoteById =
  (noteId: number) => (state: { notes: NotesState }) =>
    state.notes.notes.find((note) => note.id === noteId);

export const selectNotesCount = (state: { notes: NotesState }) =>
  state.notes.notes.length;

export const selectContactNotesCount =
  (contactId: string) => (state: { notes: NotesState }) =>
    state.notes.contactNotes[contactId]?.length || 0;

export const selectHasNotesForContact =
  (contactId: string) => (state: { notes: NotesState }) =>
    (state.notes.contactNotes[contactId]?.length || 0) > 0;

export default notesSlice.reducer;
