import { http, HttpResponse } from 'msw';

const apiBase = 'http://localhost:4000/api';

export const handlers = [
  http.get(`${apiBase}/books`, () => HttpResponse.json([])),
];
