export function parseApprovalRequest(input: unknown): string | null {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return null;
  }

  const body = input as Record<string, unknown>;

  if (Object.keys(body).length !== 1 || !Object.hasOwn(body, 'proposalId')) {
    return null;
  }

  const id = body.proposalId;

  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  ) {
    return null;
  }

  return id.toLowerCase();
}
