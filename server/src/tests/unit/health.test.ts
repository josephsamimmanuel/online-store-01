import request from 'supertest';

import { app } from '../../app';

describe('GET /health', () => {
  it('returns 200 with status ok and an ISO timestamp', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'ok',
      }),
    );
    expect(typeof response.body.timestamp).toBe('string');
    expect(() => new Date(response.body.timestamp as string).toISOString()).not.toThrow();
    expect(new Date(response.body.timestamp as string).toISOString()).toBe(
      response.body.timestamp,
    );
  });
});
