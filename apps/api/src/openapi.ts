const date = { type: 'string', format: 'date', example: '2027-05-01' };
const problem = {
  description: 'RFC 7807 problem details',
  content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/Problem' } } },
};

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Kiwi Citizen Planner API',
    version: '1.0.0',
    description:
      'Stateless NZ citizenship presence checks. Nothing is stored or logged. Planning aid only, not legal advice.',
  },
  paths: {
    '/api/v1/health': {
      get: { summary: 'Health check', responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/evaluate': {
      post: {
        summary: 'Evaluate one application date',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['input', 'applicationDate'],
                properties: {
                  input: { $ref: '#/components/schemas/Input' },
                  applicationDate: date,
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Result for the date',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/DateResult' } },
            },
          },
          '400': problem,
          '429': problem,
        },
      },
    },
    '/api/v1/scan': {
      post: {
        summary: 'Evaluate every day in a range (max 5 years)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['input', 'from', 'to'],
                properties: {
                  input: { $ref: '#/components/schemas/Input' },
                  from: date,
                  to: date,
                  minMargin: { type: 'integer', default: 0, minimum: -1000, maximum: 1000 },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Per-day results, eligible windows and the best date',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    results: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/DateResult' },
                    },
                    windows: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: { from: date, to: date },
                      },
                    },
                    best: {
                      nullable: true,
                      allOf: [{ $ref: '#/components/schemas/DateResult' }],
                    },
                  },
                },
              },
            },
          },
          '400': problem,
          '429': problem,
        },
      },
    },
  },
  components: {
    schemas: {
      Trip: {
        type: 'object',
        required: ['id', 'left', 'returned'],
        properties: {
          id: { type: 'string', maxLength: 64 },
          left: date,
          returned: date,
          planned: { type: 'boolean' },
        },
      },
      Input: {
        type: 'object',
        required: ['residenceStart', 'trips'],
        properties: {
          residenceStart: date,
          trips: { type: 'array', maxItems: 100, items: { $ref: '#/components/schemas/Trip' } },
          strictCounting: {
            type: 'boolean',
            description: 'Departure day counts as absent (default: both edge days present).',
          },
        },
      },
      Period: {
        type: 'object',
        properties: {
          index: { type: 'integer', minimum: 1, maximum: 5 },
          start: date,
          end: date,
          daysPresent: { type: 'integer' },
          spare: { type: 'integer', description: 'daysPresent minus 240' },
        },
      },
      DateResult: {
        type: 'object',
        properties: {
          date,
          status: { type: 'string', enum: ['eligible', 'ineligible', 'unavailable'] },
          periods: { type: 'array', items: { $ref: '#/components/schemas/Period' } },
          total: { type: 'integer' },
          margin: { type: 'integer', description: 'min(lowestPeriod - 240, total - 1350)' },
          failing: { type: 'array', items: { type: 'string', enum: ['period', 'total'] } },
          blamedTripIds: { type: 'array', items: { type: 'string' } },
        },
      },
      Problem: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          title: { type: 'string' },
          status: { type: 'integer' },
          detail: { type: 'string' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: { path: { type: 'string' }, message: { type: 'string' } },
            },
          },
        },
      },
    },
  },
} as const;
