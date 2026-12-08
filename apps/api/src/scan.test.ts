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

describe('POST /api/v1/scan', () => {
  it('returns results, the 10 Apr to 13 Jun window and best date 12 May', async () => {
    const res = await request(app)
      .post('/api/v1/scan')
      .send({ input, from: '2027-04-01', to: '2027-08-31' });
    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(153);
    expect(res.body.windows).toEqual([{ from: '2027-04-10', to: '2027-06-13' }]);
    expect(res.body.best).toMatchObject({ date: '2027-05-12', margin: 6 });
  });

  it('honours minMargin', async () => {
    const res = await request(app)
      .post('/api/v1/scan')
      .send({ input, from: '2027-04-01', to: '2027-08-31', minMargin: 7 });
    expect(res.body.windows).toEqual([]);
    expect(res.body.best).toBeNull();
  });

  it('rejects ranges over five years with a 400 problem', async () => {
    const res = await request(app)
      .post('/api/v1/scan')
      .send({ input, from: '2027-01-01', to: '2032-01-02' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual([expect.objectContaining({ path: 'to' })]);
  });

  it('accepts exactly five years', async () => {
    const res = await request(app)
      .post('/api/v1/scan')
      .send({ input, from: '2027-01-01', to: '2032-01-01' });
    expect(res.status).toBe(200);
  });
});
