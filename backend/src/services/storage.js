import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';
import { signDownloadToken } from '../utils/tokens.js';

const DOWNLOAD_LIFETIME_SECONDS = 5 * 60;

export const localPublicDirectory = path.join(
  config.storage.directory,
  'public'
);
// Never served as static files: documents go through the access check in the resource routes.
const localPrivateDirectory = path.join(config.storage.directory, 'private');

const saveLocally = async (file, directory) => {
  const name = `${crypto.randomUUID()}${file.extension}`;
  await fs.mkdir(directory, { recursive: true });
  await fs.copyFile(file.path, path.join(directory, name));
  return name;
};

const localStorage = {
  async savePhoto(file) {
    const id = await saveLocally(file, localPublicDirectory);
    return { id, url: `/uploads/${id}` };
  },
  saveDocument: file => saveLocally(file, localPrivateDirectory),
  removePhoto: id =>
    fs.rm(path.join(localPublicDirectory, id), { force: true }),
  removeDocument: id =>
    fs.rm(path.join(localPrivateDirectory, id), { force: true }),
  getDocumentUrl: resource =>
    `/api/resources/${resource._id}/file?token=${signDownloadToken(resource._id)}`,
};

const upload = async (file, options) => {
  try {
    return await cloudinary.uploader.upload(file.path, options);
  } catch (error) {
    console.error('Cloudinary upload failed', error);
    throw new ApiError(502, 'The file could not be stored. Please try again.');
  }
};

const privateFile = { resource_type: 'raw', type: 'authenticated' };

const cloudStorage = {
  async savePhoto(file) {
    const result = await upload(file, { resource_type: 'image' });
    return { id: result.public_id, url: result.secure_url };
  },
  async saveDocument(file) {
    const result = await upload(file, {
      ...privateFile,
      public_id: `${crypto.randomUUID()}${file.extension}`,
    });
    return result.public_id;
  },
  removePhoto: id => cloudinary.uploader.destroy(id),
  removeDocument: id => cloudinary.uploader.destroy(id, privateFile),
  getDocumentUrl: resource =>
    cloudinary.utils.private_download_url(resource.file.id, '', {
      ...privateFile,
      attachment: true,
      expires_at: Math.floor(Date.now() / 1000) + DOWNLOAD_LIFETIME_SECONDS,
    }),
};

if (config.storage.mode === 'cloudinary') {
  cloudinary.config({
    cloud_name: config.storage.cloudName,
    api_key: config.storage.apiKey,
    api_secret: config.storage.apiSecret,
  });
}

const storage =
  config.storage.mode === 'cloudinary' ? cloudStorage : localStorage;

export const { savePhoto, saveDocument, getDocumentUrl } = storage;

export const getLocalDocumentPath = id => path.join(localPrivateDirectory, id);

/** A file left behind is harmless, so a failed delete is logged and does not fail the request. */
const removeQuietly = async (remove, id) => {
  if (!id) return;
  try {
    await remove(id);
  } catch (error) {
    console.error('A stored file could not be deleted', error);
  }
};

export const removePhoto = id => removeQuietly(storage.removePhoto, id);

export const removeDocument = id => removeQuietly(storage.removeDocument, id);
