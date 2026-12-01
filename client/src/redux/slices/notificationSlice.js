import { createSlice, createAsyncThunk, isAnyOf } from '@reduxjs/toolkit';
import { notificationService } from '../../services/notification.service';

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async ({ refresh = false, ...params } = {}, { rejectWithValue }) => {
  try {
    const res = await notificationService.getAll({ limit: 50, ...params });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch notifications');
  }
}, {
  condition: (options, { getState }) => options?.refresh || !getState().notifications.loading,
});

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id, { rejectWithValue }) => {
  try {
    await notificationService.markAsRead(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const markAllNotificationsRead = createAsyncThunk('notifications/markAllRead', async (_, { rejectWithValue }) => {
  try {
    await notificationService.markAllAsRead();
    return true;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const deleteNotification = createAsyncThunk('notifications/delete', async (id, { rejectWithValue }) => {
  try {
    await notificationService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const initialState = {
  list: [],
  unreadCount: 0,
  pagination: null,
  loading: false,
  requestId: null,
  pendingWrites: {},
  error: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase('auth/logout', () => initialState)
      .addCase('auth/getMe/rejected', () => initialState)
      .addCase(fetchNotifications.pending, (state, action) => {
        state.loading = true;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.loading = false;
        state.error = null;
        state.list = action.payload.data?.notifications || [];
        state.unreadCount = action.payload.data?.unreadCount || 0;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(markNotificationRead.fulfilled, (state, action) => {
        if (!state.pendingWrites[action.meta.requestId]) return;
        const n = state.list.find((n) => n._id === action.payload);
        if (n && !n.isRead) {
          n.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })

      .addCase(markAllNotificationsRead.fulfilled, (state, action) => {
        if (!state.pendingWrites[action.meta.requestId]) return;
        state.list.forEach((n) => { n.isRead = true; });
        state.unreadCount = 0;
      })

      .addCase(deleteNotification.fulfilled, (state, action) => {
        if (!state.pendingWrites[action.meta.requestId]) return;
        const n = state.list.find((n) => n._id === action.payload);
        if (n && !n.isRead) state.unreadCount = Math.max(0, state.unreadCount - 1);
        state.list = state.list.filter((n) => n._id !== action.payload);
      })
      .addMatcher(isAnyOf(markNotificationRead.pending, markAllNotificationsRead.pending, deleteNotification.pending), (state, action) => {
        state.pendingWrites[action.meta.requestId] = true;
      })
      .addMatcher(isAnyOf(markNotificationRead.fulfilled, markAllNotificationsRead.fulfilled, deleteNotification.fulfilled), (state, action) => {
        if (!state.pendingWrites[action.meta.requestId]) return;
        // A fetch started before this change may still contain the old read state.
        state.requestId = null;
        state.loading = false;
        delete state.pendingWrites[action.meta.requestId];
      })
      .addMatcher(isAnyOf(markNotificationRead.rejected, markAllNotificationsRead.rejected, deleteNotification.rejected), (state, action) => {
        delete state.pendingWrites[action.meta.requestId];
      });
  },
});

export const { clearError } = notificationSlice.actions;
export default notificationSlice.reducer;
