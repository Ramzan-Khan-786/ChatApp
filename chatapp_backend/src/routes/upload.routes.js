import express from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import { attachmentUpload } from '../middlewares/multer.middleware.js';
import { uploadAttachment } from '../controllers/upload.controller.js';

const router = express.Router();
router.post('/', authMiddleware, attachmentUpload.single('file'), uploadAttachment);
export default router;
