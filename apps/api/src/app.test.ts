import { Writable } from 'node:stream';
import pino from 'pino';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';

const quiet = pino({ level: 'silent' });

describe('GET /api/v1/health', () => {
  it('returns ok', async () => {
    const res = await request(createApp({ logger: quiet })).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('sets security headers and hides the framework', async () => {
    const res = await request(createApp({ logger: quiet })).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('CORS', () => {
  const app = createApp({ logger: quiet, corsOrigins: ['https://app.example'] });

  it('allows the configured origin', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', 'https://app.example');
    expect(res.headers['access-control-allow-origin']).toBe('https://app.example');
  });

  it('gives other origins no CORS headers', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('errors', () => {
  const app = createApp({ logger: quiet });

  it('returns a problem+json 404', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/);
    expect(res.body).toMatchObject({ status: 404, title: 'Not Found' });
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.title).toBe('Bad Request');
  });

  it('rejects bodies over 100 KB with 413', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ pad: 'x'.repeat(110_000) }));
    expect(res.status).toBe(413);
  });
});

describe('rate limiting', () => {
  it('returns problem+json 429 after the limit', async () => {
    const app = createApp({ logger: quiet, rateLimit: { windowMs: 60_000, limit: 2 } });
    await request(app).get('/api/v1/health');
    await request(app).get('/api/v1/health');
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(429);
    expect(res.body.title).toBe('Too Many Requests');
  });
});

describe('logging', () => {
  it('never writes request bodies or query strings to the log', async () => {
    const lines: string[] = [];
    const sink = new Writable({
      write(chunk, _enc, cb) {
        lines.push(String(chunk));
        cb();
      },
    });
    const app = createApp({ logger: pino({ level: 'info' }, sink) });
    await request(app)
      .post('/api/v1/health?secret=querysecret')
      .send({ residenceStart: 'SECRET-2019-04-05' });
    const log = lines.join('');
    expect(log).toContain('/api/v1/health');
    expect(log).not.toContain('SECRET');
    expect(log).not.toContain('querysecret');
  });
});
