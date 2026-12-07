import pino from 'pino';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';

describe('GET /api/docs', () => {
  it('serves an OpenAPI document covering every endpoint', async () => {
    const res = await request(createApp({ logger: pino({ level: 'silent' }) })).get('/api/docs');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toMatch(/^3\./);
    expect(Object.keys(res.body.paths).sort()).toEqual([
      '/api/v1/evaluate',
      '/api/v1/health',
      '/api/v1/scan',
    ]);
  });
});
