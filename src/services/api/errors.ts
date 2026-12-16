import { isAxiosError } from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (error.response) return `Request failed (${error.response.status}).`;
    if (error.request) return "The server could not be reached. Check your connection.";
  }
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
