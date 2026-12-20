export function admissionCountText({
  pageSize,
  totalCount,
  hasMore,
  foundTemplate,
  shownTemplate,
}: {
  pageSize: number;
  totalCount: number | null;
  hasMore: boolean;
  foundTemplate: string;
  shownTemplate: string;
}): string {
  if (totalCount !== null) {
    return foundTemplate.replace("{count}", String(totalCount));
  }
  if (hasMore) {
    return shownTemplate.replace("{count}", String(pageSize));
  }
  return foundTemplate.replace("{count}", String(pageSize));
}
