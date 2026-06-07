import { NextResponse } from "next/server";

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ApiErrorResponse = {
  success: false;
  error: string;
  details?: unknown;
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export function successResponse<T>(
  data: T,
  message?: string,
  status = 200
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json({ success: true, data, message }, { status });
}

export function errorResponse(
  error: string,
  status = 400,
  details?: unknown
): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ success: false, error, details }, { status });
}

export function unauthorizedResponse(
  message = "Unauthorized"
): NextResponse<ApiErrorResponse> {
  return errorResponse(message, 401);
}

export function forbiddenResponse(
  message = "Forbidden"
): NextResponse<ApiErrorResponse> {
  return errorResponse(message, 403);
}

export function notFoundResponse(
  resource = "Resource"
): NextResponse<ApiErrorResponse> {
  return errorResponse(`${resource} not found`, 404);
}

export function serverErrorResponse(
  message = "Internal server error"
): NextResponse<ApiErrorResponse> {
  // Never leak stack traces
  return errorResponse(message, 500);
}
