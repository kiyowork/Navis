export function redactSecrets(value: string, secrets: string[]): string {
  return secrets.filter((secret) => secret.length > 0).reduce((text, secret) => text.split(secret).join("[redacted]"), value);
}
