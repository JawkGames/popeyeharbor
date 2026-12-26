export function read(k, f) {
  try {
    return localStorage.getItem('harbor.' + k) ?? f;
  } catch {
    return f;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem('harbor.' + k, v);
  } catch {}
}
