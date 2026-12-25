export function formatUptime(uptimeMs: number): string {
  if (uptimeMs < 1000) {
    return `${uptimeMs} ms`;
  }
  const seconds = Math.floor(uptimeMs / 1000);
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}
