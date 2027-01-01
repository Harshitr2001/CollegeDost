import { Router } from 'express';
import * as posts from '../controllers/posts.js';
import { requireAuth } from '../middleware/auth.js';
import { loadFeed, loadPost } from '../middleware/feed.js';
import { acceptPhoto } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { answerSchema, postSchema, voteSchema } from '../utils/schemas.js';

const feedRoutes = Router({ mergeParams: true });

feedRoutes.get('/', posts.listPosts);
feedRoutes.get('/hashtags', posts.listTopHashtags);
feedRoutes.post('/', acceptPhoto, validateBody(postSchema), posts.createPost);

feedRoutes.use('/:id', loadPost);
feedRoutes.delete('/:id', posts.removePost);
feedRoutes.put('/:id/vote', validateBody(voteSchema), posts.vote);
feedRoutes.post('/:id/answers', validateBody(answerSchema), posts.addAnswer);
feedRoutes.delete('/:id/answers/:answerId', posts.removeAnswer);
feedRoutes.post('/:id/report', posts.reportPost);

export const postRoutes = Router();
postRoutes.use('/:feed', requireAuth, loadFeed, feedRoutes);
