import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authHeader } from '../../utils/auth-header';

import { BLOG_URL } from '../../utils/config';

export const getPosts = createAsyncThunk('blog/getPosts', async () => {
  //   let header: any = await authHeader();
  const response = await fetch(`${BLOG_URL}/posts?_embed&per_page=100`, {
    method: 'GET',
    // headers: header,
  });


  //console.log('blog response',response);

  return (await response.json()) as any;
});


export const getPostsByCategoryId = createAsyncThunk(
  'blog/getPostsByCategoryId',
  async ({ id }: any) => {
    //   let header: any = await authHeader();
    const response = await fetch(
      `${BLOG_URL}/posts/?_embed&categories=${id}&per_page=100`,
      {
        method: 'GET',
        // headers: header,
      },
    );
    return (await response.json()) as any;
  },
);

export const getPost = createAsyncThunk('blog/getPost', async ({ id }: any) => {
  let header: any = await authHeader();

  const response = await fetch(`${BLOG_URL}/posts/${id}?_embed`, {
    method: 'GET',
    headers: header,
  });
  return (await response.json()) as any;
});

const blogSlice = createSlice({
  name: 'blog',
  initialState: {
    posts: [],
    categoryPosts: [],
    post: null as any,
    loading: false,
  },
  reducers: {
    clearMessage(state: any) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    //GET POSTS
    builder.addCase(getPosts.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getPosts.fulfilled, (state, action) => {
      console.log('Fulfilled case');

      if (action.payload) {
        console.log('setting payload');
        state.posts = action.payload;
      }

      state.loading = false;
    });
    builder.addCase(getPosts.rejected, (state) => {
      console.log('Rejected');
      console.log('this is a reject block')
      // console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //GET POSTS by category
    builder.addCase(getPostsByCategoryId.pending, state => {
      console.log('Pending');
      console.log('this is a pending block')
      state.loading = true;
    });
    builder.addCase(getPostsByCategoryId.fulfilled, (state, action) => {
      console.log('Fulfilled case');

      if (action.payload) {
        console.log('setting payload');
        state.categoryPosts = action.payload;
      }

      state.loading = false;
    });
    builder.addCase(getPostsByCategoryId.rejected, (state) => {
      console.log('Rejected');
      // console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //GET POST
    builder.addCase(getPost.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getPost.fulfilled, (state, action) => {
      console.log('Fulfilled case');

      if (action.payload) {
        state.post = action.payload;
      }

      state.loading = false;
    });
    builder.addCase(getPost.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });
  },
});

export const { clearMessage } = blogSlice.actions;

export default blogSlice.reducer;
