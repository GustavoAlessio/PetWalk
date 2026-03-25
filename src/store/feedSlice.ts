import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FeedState, Post } from '../types';

const initialState: FeedState = {
  posts: [],
  isLoading: false,
  hasMore: true,
  lastPostId: null,
  activeFilter: 'recent',
};

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    setPosts(state, action: PayloadAction<Post[]>) {
      state.posts = action.payload;
      state.hasMore = action.payload.length >= 10;
    },
    appendPosts(state, action: PayloadAction<Post[]>) {
      const existingIds = new Set(state.posts.map((p) => p.id));
      const newPosts = action.payload.filter((p) => !existingIds.has(p.id));
      state.posts = [...state.posts, ...newPosts];
      state.hasMore = action.payload.length >= 10;
    },
    addPost(state, action: PayloadAction<Post>) {
      state.posts = [action.payload, ...state.posts];
    },
    updatePost(state, action: PayloadAction<Partial<Post> & { id: string }>) {
      const index = state.posts.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.posts[index] = { ...state.posts[index], ...action.payload };
      }
    },
    removePost(state, action: PayloadAction<string>) {
      state.posts = state.posts.filter((p) => p.id !== action.payload);
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setLastPostId(state, action: PayloadAction<string | null>) {
      state.lastPostId = action.payload;
    },
    setActiveFilter(state, action: PayloadAction<'recent' | 'popular' | 'friends'>) {
      state.activeFilter = action.payload;
      state.posts = [];
      state.lastPostId = null;
      state.hasMore = true;
    },
    toggleLike(state, action: PayloadAction<{ postId: string; userId: string }>) {
      const post = state.posts.find((p) => p.id === action.payload.postId);
      if (post) {
        const likeIndex = post.likes.indexOf(action.payload.userId);
        if (likeIndex >= 0) {
          post.likes.splice(likeIndex, 1);
        } else {
          post.likes.push(action.payload.userId);
        }
      }
    },
    incrementCommentCount(state, action: PayloadAction<string>) {
      const post = state.posts.find((p) => p.id === action.payload);
      if (post) {
        post.commentCount += 1;
      }
    },
  },
});

export const {
  setPosts,
  appendPosts,
  addPost,
  updatePost,
  removePost,
  setLoading,
  setLastPostId,
  setActiveFilter,
  toggleLike,
  incrementCommentCount,
} = feedSlice.actions;

export default feedSlice.reducer;
