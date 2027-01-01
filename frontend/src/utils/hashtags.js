/** Hashtag pages leave out the "#", which has its own meaning in web addresses. */
export const hashtagUrl = (feed, hashtag) => {
  const name = encodeURIComponent(hashtag.replace('#', ''));
  return feed === 'college' ? `/college/hashtag/${name}` : `/hashtag/${name}`;
};
