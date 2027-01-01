import { College } from '../models/College.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeCollege } from '../utils/serializers.js';

export const listColleges = async (req, res) => {
  const colleges = await College.find().sort({ universityName: 1 });
  res.json({ colleges: colleges.map(serializeCollege) });
};

export const addCollege = async (req, res) => {
  const { name, address } = req.body;
  if (await College.exists({ universityName: name })) {
    throw new ApiError(409, 'This college is already in the list');
  }

  const college = await College.create({
    universityName: name,
    universityAddress: address,
  });
  res
    .status(201)
    .json({ message: 'College added', college: serializeCollege(college) });
};
