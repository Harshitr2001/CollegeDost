import { Resource } from '../models/Resource.js';
import {
  getDocumentUrl,
  getLocalDocumentPath,
  removeDocument,
  saveDocument,
} from '../services/storage.js';
import { ApiError } from '../utils/ApiError.js';
import { contains, queryText } from '../utils/search.js';
import { AUTHOR_FIELDS, serializeResource } from '../utils/serializers.js';
import { verifyDownloadToken } from '../utils/tokens.js';

const MAX_RESULTS = 100;
const UPLOADER = { path: 'resourceUploaderName', select: AUTHOR_FIELDS };

/** Resources belong to one college. Admins can reach all of them by id. */
const findResource = async req => {
  const scope = req.user.isAdmin
    ? {}
    : { resourceUniversityName: req.user.university };
  const resource = await Resource.findOne({ _id: req.params.id, ...scope });
  if (!resource) throw new ApiError(404, 'This resource no longer exists');
  return resource;
};

export const listResources = async (req, res) => {
  const search = queryText(req.query.search);
  const limit = Math.min(
    Number.parseInt(req.query.limit) || MAX_RESULTS,
    MAX_RESULTS
  );

  const resources = await Resource.find({
    resourceUniversityName: req.user.university,
    ...(search && { resourcesname: contains(search) }),
  })
    .sort({ _id: -1 })
    .limit(Math.max(limit, 1))
    .populate(UPLOADER);

  res.json({
    resources: resources.map(item => serializeResource(item, req.user)),
  });
};

export const addResource = async (req, res) => {
  const { name, url } = req.body;
  if (Boolean(req.file) === Boolean(url)) {
    throw new ApiError(400, 'Add either a file or a link');
  }

  const fileId = req.file && (await saveDocument(req.file));
  try {
    const resource = await Resource.create({
      resourcesname: name,
      resourceUniversityName: req.user.university,
      resourceUploaderName: req.user._id,
      resourceUrl: url,
      file: fileId && {
        id: fileId,
        name: req.file.originalname,
        size: req.file.size,
      },
    });
    await resource.populate(UPLOADER);
    res.status(201).json({
      message: 'Resource added',
      resource: serializeResource(resource, req.user),
    });
  } catch (error) {
    await removeDocument(fileId);
    throw error;
  }
};

/** A browser download cannot send the login token, so it gets a short-lived address instead. */
export const createDownload = async (req, res) => {
  const resource = await findResource(req);
  if (!resource.file?.id) {
    throw new ApiError(404, 'This resource has no file');
  }
  res.json({ url: getDocumentUrl(resource) });
};

/** Used with local storage only. Cloudinary serves its own signed addresses. */
export const downloadFile = async (req, res) => {
  const download = verifyDownloadToken(String(req.query.token));
  if (download?.resource !== req.params.id) {
    throw new ApiError(403, 'This download link has expired');
  }
  const resource = await Resource.findById(req.params.id);
  if (!resource?.file?.id) throw new ApiError(404, 'Not found');
  res.download(getLocalDocumentPath(resource.file.id), resource.file.name);
};

export const removeResource = async (req, res) => {
  const resource = await findResource(req);
  const isOwner = resource.resourceUploaderName?.equals(req.user._id);
  if (!req.user.isAdmin && !isOwner) {
    throw new ApiError(403, 'You can only delete your own resources');
  }
  await resource.deleteOne();
  await removeDocument(resource.file?.id);
  res.json({ message: 'Resource deleted' });
};
