import { client } from './client.js';

export const signup = details => client.post('/auth/signup', details);
export const login = details => client.post('/auth/login', details);
export const getAccount = () => client.get('/auth/me');
export const verifyEmail = token =>
  client.post('/auth/verify-email', { token });
export const requestReset = email =>
  client.post('/auth/forgot-password', { email });
export const resetPassword = details =>
  client.post('/auth/reset-password', details);

export const getColleges = () => client.get('/colleges');
export const addCollege = details => client.post('/colleges', details);
