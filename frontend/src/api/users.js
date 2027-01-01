import { client } from './client.js';

export const searchUsers = search =>
  client.get('/users', { params: { search } });
export const getProfile = id => client.get(`/users/${id}`);

/** "relation" is follow or block. */
export const setRelation = ({ id, relation, isOn }) =>
  client.request({
    url: `/users/${id}/${relation}`,
    method: isOn ? 'PUT' : 'DELETE',
  });
