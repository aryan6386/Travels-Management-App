import express from 'express';
import { getAgentLedger } from '../controllers/ledgerController.js';
import { verifyToken } from '../middleware/authMiddleware.js';



const router = express.Router();

router.get('/:agentId', verifyToken, getAgentLedger);

export default router;
