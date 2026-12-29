/** Serializes a handler result as a JSON HTTP response. */
export function jsonResponse(result: {
  status: number;
  data: unknown;
  error: string;
}) {
  return Response.json(
    { data: result.data, ...(result.error && { error: result.error }) },
    { status: result.status },
  );
}
