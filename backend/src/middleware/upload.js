import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const MB = 1024 * 1024;

const startsWith = signature => content =>
  content
    .subarray(0, signature.length)
    .equals(Buffer.from(signature, 'latin1'));

/** Office files are ZIP archives that hold a folder named after the program. */
const isOfficeFile = folder => content =>
  startsWith('PK\x03\x04')(content) && content.includes(`${folder}/`);

const isOldOfficeFile = startsWith('\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1');
const isJpeg = startsWith('\xff\xd8\xff');

const images = {
  '.jpg': isJpeg,
  '.jpeg': isJpeg,
  '.png': startsWith('\x89PNG'),
  '.gif': startsWith('GIF8'),
  '.webp': content =>
    startsWith('RIFF')(content) &&
    content.subarray(8, 12).toString('latin1') === 'WEBP',
};

const documents = {
  '.pdf': startsWith('%PDF-'),
  '.ppt': isOldOfficeFile,
  '.pptx': isOfficeFile('ppt'),
  '.doc': isOldOfficeFile,
  '.docx': isOfficeFile('word'),
  '.jpg': isJpeg,
  '.jpeg': isJpeg,
  '.png': images['.png'],
};

/**
 * Accepts one optional file. The name only picks the type to expect: the content has to match it,
 * because the name and MIME type are chosen by the sender.
 */
const acceptFile = (types, { maxSize, invalidMessage }) => {
  const parse = multer({
    dest: os.tmpdir(),
    defParamCharset: 'utf8',
    limits: { fileSize: maxSize, files: 1 },
  }).single('file');

  const inspect = async (req, res, next) => {
    if (!req.file) return next();

    res.once('close', () => fs.rm(req.file.path, { force: true }));

    const extension = path.extname(req.file.originalname).toLowerCase();
    const matches = Object.hasOwn(types, extension) && types[extension];
    if (!matches || !matches(await fs.readFile(req.file.path))) {
      throw new ApiError(400, invalidMessage);
    }
    req.file.extension = extension;
    next();
  };

  return [parse, inspect];
};

export const acceptPhoto = acceptFile(images, {
  maxSize: 5 * MB,
  invalidMessage: 'Please choose a JPG, PNG, WebP or GIF image',
});

export const acceptDocument = acceptFile(documents, {
  maxSize: 20 * MB,
  invalidMessage: 'Please choose a PDF, PowerPoint, Word, JPG or PNG file',
});
