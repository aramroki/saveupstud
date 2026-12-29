const PUBLIC_SECRET_NAME =
  /^NEXT_PUBLIC_.*(SECRET|SERVICE_ROLE|DATABASE_URL|PASSWORD|PRIVATE_KEY|KEYSTORE)/i;

/** Fail closed if a secret-like value is exposed through a NEXT_PUBLIC_ variable. */
export function assertNoPublicSecrets(env: Record<string, string | undefined> = process.env): void {
  for (const [name, value] of Object.entries(env)) {
    if (!value) continue;
    if (PUBLIC_SECRET_NAME.test(name)) {
      throw new Error(`Refusing to start: ${name} must not be a public environment variable`);
    }
  }
}

export function publicSecretEnvNames(
  env: Record<string, string | undefined> = process.env,
): string[] {
  return Object.keys(env).filter((name) => PUBLIC_SECRET_NAME.test(name) && Boolean(env[name]));
}
