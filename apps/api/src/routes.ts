import { evaluate } from '@kcp/core';
import { Router } from 'express';
import { parseBody } from './problem';
import { evaluateBody } from './schemas';

export const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.post('/evaluate', (req, res) => {
  const { input, applicationDate } = parseBody(evaluateBody, req.body);
  res.json(evaluate(input, applicationDate));
});
