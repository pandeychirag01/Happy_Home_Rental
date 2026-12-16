import { uploadMediaToCloudinary } from './media.service.js';

export async function uploadMediaHandler(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No media file uploaded.' });
    }

    const data = await uploadMediaToCloudinary(req.file, req.body?.propertyId);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
