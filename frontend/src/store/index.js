import { configureStore } from '@reduxjs/toolkit';
import { postsReducer } from './postsSlice.js';
import { sessionReducer } from './sessionSlice.js';

export const store = configureStore({
  reducer: { session: sessionReducer, posts: postsReducer },
});
