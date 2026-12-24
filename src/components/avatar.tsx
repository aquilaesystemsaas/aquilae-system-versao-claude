/** Círculo com as iniciais. Decorativo: o nome sempre aparece ao lado ou no rótulo do link. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  return (
    <span aria-hidden="true" className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}>{initials}</span>
  );
}
