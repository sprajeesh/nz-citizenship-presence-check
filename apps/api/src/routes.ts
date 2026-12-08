import { bestDate, evaluate, findWindows, scan } from '@kcp/domain';
import { Router } from 'express';
import { parseBody } from './problem';
import { evaluateBody, scanBody } from './schemas';

export const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.post('/evaluate', (req, res) => {
  const { input, applicationDate } = parseBody(evaluateBody, req.body);
  res.json(evaluate(input, applicationDate));
});

router.post('/scan', (req, res) => {
  const { input, from, to, minMargin } = parseBody(scanBody, req.body);
  const results = scan(input, from, to);
  res.json({
    results,
    windows: findWindows(results, minMargin),
    best: bestDate(results, minMargin),
  });
});
