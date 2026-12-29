/** Log abusive traffic without IP addresses, cookies, query strings, or secrets. */
export function logRateLimitedRequest(method: string, pathname: string): void {
  console.warn(
    JSON.stringify({
      event: "rate_limited",
      method,
      path: pathname,
    }),
  );
}
