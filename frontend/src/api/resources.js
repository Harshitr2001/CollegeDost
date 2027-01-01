import { client, mediaUrl, toFormData } from './client.js';

export const getResources = params => client.get('/resources', { params });

export const addResource = ({ name, url, file }) =>
  client.post('/resources', toFormData({ name, url, file }));

export const deleteResource = id => client.delete(`/resources/${id}`);

/** The answer is sent as an attachment, so the browser saves the file and stays on the page. */
export const downloadResource = async id => {
  const { url } = await client.post(`/resources/${id}/download`);
  window.location.assign(mediaUrl(url));
};
