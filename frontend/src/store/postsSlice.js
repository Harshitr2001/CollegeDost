import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getPosts } from '../api/posts.js';

/** Starts a new list. The query holds the feed and optionally a hashtag or an author. */
export const loadPosts = createAsyncThunk('posts/load', query =>
  getPosts(query)
);

export const loadOlderPosts = createAsyncThunk(
  'posts/loadOlder',
  (query, { getState }) =>
    getPosts({ ...query, before: getState().posts.nextCursor })
);

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    status: 'loading',
    items: [],
    nextCursor: null,
    error: null,
    isLoadingOlder: false,
    // Identifies the list on screen, so a slow answer for another list is ignored.
    listId: null,
    // Grows when a post is added or removed, which refreshes the hashtags and recent questions.
    revision: 0,
  },
  reducers: {
    postAdded: (state, { payload }) => {
      state.items.unshift(payload);
      state.revision += 1;
    },
    postChanged: (state, { payload }) => {
      const index = state.items.findIndex(post => post._id === payload._id);
      if (index >= 0) state.items[index] = payload;
    },
    postRemoved: (state, { payload }) => {
      state.items = state.items.filter(post => post._id !== payload);
      state.revision += 1;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadPosts.pending, (state, { meta }) => {
        state.status = 'loading';
        state.items = [];
        state.nextCursor = null;
        state.error = null;
        state.isLoadingOlder = false;
        state.listId = meta.requestId;
      })
      .addCase(loadPosts.fulfilled, (state, { payload, meta }) => {
        if (state.listId !== meta.requestId) return;
        state.status = 'ready';
        state.items = payload.posts;
        state.nextCursor = payload.nextCursor;
      })
      .addCase(loadPosts.rejected, (state, { error, meta }) => {
        if (state.listId !== meta.requestId) return;
        state.status = 'failed';
        state.error = error.message;
      })
      .addCase(loadOlderPosts.pending, (state, { meta }) => {
        state.isLoadingOlder = true;
        state.olderRequestId = meta.requestId;
      })
      .addCase(loadOlderPosts.fulfilled, (state, { payload, meta }) => {
        if (!state.isLoadingOlder || state.olderRequestId !== meta.requestId) {
          return;
        }
        state.isLoadingOlder = false;
        state.items.push(...payload.posts);
        state.nextCursor = payload.nextCursor;
      })
      .addCase(loadOlderPosts.rejected, state => {
        state.isLoadingOlder = false;
      });
  },
});

export const { postAdded, postChanged, postRemoved } = postsSlice.actions;
export const postsReducer = postsSlice.reducer;
