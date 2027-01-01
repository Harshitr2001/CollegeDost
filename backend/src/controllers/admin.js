import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { deleteAccount } from '../services/accounts.js';
import { ApiError } from '../utils/ApiError.js';
import { contains, queryText } from '../utils/search.js';
import {
  AUTHOR_FIELDS,
  serializeAccount,
  serializeReport,
} from '../utils/serializers.js';

const MAX_RESULTS = 50;

export const listReports = async (req, res) => {
  const reports = await Report.find()
    .sort({ _id: -1 })
    .populate({ path: 'postedBy', select: AUTHOR_FIELDS });
  res.json({ reports: reports.map(serializeReport) });
};

export const dismissReport = async (req, res) => {
  const { deletedCount } = await Report.deleteOne({ _id: req.params.id });
  if (!deletedCount) throw new ApiError(404, 'This report no longer exists');
  res.json({ message: 'Report dismissed' });
};

export const searchUsers = async (req, res) => {
  const search = queryText(req.query.search);
  const match = contains(search);
  const users = await User.find(
    search ? { $or: [{ name: match }, { email: match }] } : {}
  )
    .sort({ name: 1 })
    .limit(MAX_RESULTS);
  res.json({ users: users.map(serializeAccount) });
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'This user no longer exists');
  if (user.isAdmin) {
    throw new ApiError(403, 'Admin accounts cannot be deleted here');
  }
  await deleteAccount(user);
  res.json({ message: `${user.name} was deleted` });
};
