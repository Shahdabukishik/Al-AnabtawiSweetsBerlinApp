import { isAxiosError } from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (error.response) {
      const data = error.response.data as { message?: string | string[] } | undefined;
      if (Array.isArray(data?.message) && data.message.length > 0) {
        return data.message.join("\n");
      }
      if (typeof data?.message === "string" && data.message.trim().length > 0) {
        return data.message;
      }
      return `Request failed (${error.response.status}).`;
    }
    if (error.request) return "The server could not be reached. Check your connection.";
  }
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
