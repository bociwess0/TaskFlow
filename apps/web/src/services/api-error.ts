/**
 * Error thrown by the service layer when a request fails.
 * Mock services throw it today; the real API client will throw the same error
 * with the HTTP status of the response, so components don't change.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

/** 4xx: the request itself is wrong (400, 404, 409…), so sending it again won't help. */
export function isClientError(error: unknown): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}

/** 409: the request conflicts with existing data (e.g. a duplicate e-mail). */
export function isConflictError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409;
}

/** 401: nobody is signed in, or the session is no longer valid. */
export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/** 403: signed in, but the role or project access doesn't allow it. */
export function isForbiddenError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}
