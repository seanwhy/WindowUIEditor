let counter = 1;

export function createId(prefix = 'n'): string {
  const rand = Math.random().toString(36).slice(2, 6);
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}_${rand}`;
}
