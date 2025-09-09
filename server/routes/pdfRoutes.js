import express from 'express';
import { generateLedgerPDF } from '../controllers/pdfController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:agentId', verifyToken, generateLedgerPDF);

export default router;
