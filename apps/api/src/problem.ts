import type { NextFunction, Request, Response } from 'express';
import type { ZodType, ZodTypeDef } from 'zod';

/** RFC 7807 problem details. */
export type Problem = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  errors?: Array<{ path: string; message: string }>;
};

export class ProblemError extends Error {
  constructor(
    readonly status: number,
    readonly title: string,
    readonly detail?: string,
    readonly errors?: Problem['errors'],
  ) {
    super(title);
    this.name = 'ProblemError';
  }
}

const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function sendProblem(
  res: Response,
  status: number,
  title: string,
  rest: Partial<Problem> = {},
) {
  const body: Problem = { type: `urn:kcp:problem:${slug(title)}`, title, status, ...rest };
  res.status(status).type('application/problem+json').json(body);
}

export function notFound(req: Request, res: Response) {
  sendProblem(res, 404, 'Not Found', { detail: `No route for ${req.method} ${req.path}` });
}

/** Maps errors to problem responses. Never echoes request bodies or logs them. */
export function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) return next(err);
  if (err instanceof ProblemError) {
    return sendProblem(res, err.status, err.title, { detail: err.detail, errors: err.errors });
  }
  const type = (err as { type?: string } | null)?.type;
  if (type === 'entity.too.large') {
    return sendProblem(res, 413, 'Payload Too Large', { detail: 'Body exceeds 100 KB.' });
  }
  if (type === 'entity.parse.failed') {
    return sendProblem(res, 400, 'Bad Request', { detail: 'Body is not valid JSON.' });
  }
  sendProblem(res, 500, 'Internal Server Error');
}

/** Parse a request body with a zod schema or throw a 400 problem listing each failing field. */
export function parseBody<T>(schema: ZodType<T, ZodTypeDef, unknown>, body: unknown): T {
  const result = schema.safeParse(body);
  if (result.success) return result.data;
  throw new ProblemError(
    400,
    'Validation Failed',
    'The request body is invalid.',
    result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
  );
}
