import { EXAMPLE_RESIDENCE_START, EXAMPLE_TRIPS } from '@kcp/domain/testing';
import pino from 'pino';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';

const app = createApp({ logger: pino({ level: 'silent' }) });
const input = {
  residenceStart: EXAMPLE_RESIDENCE_START,
  trips: [...EXAMPLE_TRIPS, { id: 'x', left: '2026-11-25', returned: '2027-03-25', planned: true }],
};

describe('POST /api/v1/evaluate', () => {
  it('returns the fixture result (margin 6 on 2027-05-01)', async () => {
    const res = await request(app)
      .post('/api/v1/evaluate')
      .send({ input, applicationDate: '2027-05-01' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('eligible');
    expect(res.body.margin).toBe(6);
    expect(res.body.total).toBe(1449);
    expect(res.body.periods.map((p: { daysPresent: number }) => p.daysPresent)).toEqual([
      246, 314, 365, 261, 263,
    ]);
  });

  it('marks a date inside the trip unavailable', async () => {
    const res = await request(app)
      .post('/api/v1/evaluate')
      .send({ input, applicationDate: '2027-01-15' });
    expect(res.body.status).toBe('unavailable');
  });

  it('applies strict counting', async () => {
    const loose = await request(app)
      .post('/api/v1/evaluate')
      .send({ input, applicationDate: '2027-05-01' });
    const strict = await request(app)
      .post('/api/v1/evaluate')
      .send({ input: { ...input, strictCounting: true }, applicationDate: '2027-05-01' });
    expect(strict.body.total).toBeLessThan(loose.body.total);
  });

  it('returns a 400 problem listing invalid fields', async () => {
    const res = await request(app)
      .post('/api/v1/evaluate')
      .send({ input, applicationDate: 'tomorrow' });
    expect(res.status).toBe(400);
    expect(res.headers['content-type']).toMatch(/problem\+json/);
    expect(res.body.errors).toEqual([expect.objectContaining({ path: 'applicationDate' })]);
  });

  it('does not echo submitted values in the error', async () => {
    const res = await request(app)
      .post('/api/v1/evaluate')
      .send({ input, applicationDate: 'SECRET-VALUE' });
    expect(JSON.stringify(res.body)).not.toContain('SECRET-VALUE');
  });
});
