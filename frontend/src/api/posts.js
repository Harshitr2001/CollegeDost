import { client, toFormData } from './client.js';

/** Every post remembers its feed ("all" or "college"), because its address depends on it. */
const withFeed = (feed, post) => ({ ...post, feed });
const postUrl = ({ feed, _id }) => `/posts/${feed}/${_id}`;

const returnsPost = async (feed, request) => {
  const result = await request;
  return { ...result, post: withFeed(feed, result.post) };
};

export const getPosts = async ({ feed, ...params }) => {
  const { posts, nextCursor } = await client.get(`/posts/${feed}`, { params });
  return { posts: posts.map(post => withFeed(feed, post)), nextCursor };
};

export const getTopHashtags = feed => client.get(`/posts/${feed}/hashtags`);

export const createPost = ({ feed, body, photo }) =>
  returnsPost(
    feed,
    client.post(`/posts/${feed}`, toFormData({ body, file: photo }))
  );

export const deletePost = post => client.delete(postUrl(post));

export const voteOnPost = ({ post, vote }) =>
  returnsPost(post.feed, client.put(`${postUrl(post)}/vote`, { vote }));

export const addAnswer = ({ post, text }) =>
  returnsPost(post.feed, client.post(`${postUrl(post)}/answers`, { text }));

export const deleteAnswer = ({ post, answerId }) =>
  returnsPost(post.feed, client.delete(`${postUrl(post)}/answers/${answerId}`));

export const reportPost = post => client.post(`${postUrl(post)}/report`);
