import type { PropsWithChildren, ReactNode } from 'react'

export function Panel({ title, icon, children, className = '' }: PropsWithChildren<{ title?: string; icon?: ReactNode; className?: string }>) {
  return <section className={`panel ${className}`}>{title && <div className="panel-heading">{icon}<h2>{title}</h2></div>}{children}</section>
}

export function Feedback({ children, kind = 'info' }: PropsWithChildren<{ kind?: 'info' | 'success' | 'warning' }>) {
  return <div className={`feedback feedback-${kind}`} role="status">{children}</div>
}

export function DataTable({ headers, rows, caption, highlight }: { headers: string[]; rows: (string | number | null)[][]; caption?: string; highlight?: string | number | null | (string | number)[] }) {
  const highlightedValues = new Set((Array.isArray(highlight) ? highlight : [highlight]).filter((value): value is string | number => value !== null && value !== undefined).map(String))
  return <div className="table-scroll"><table>{caption && <caption>{caption}</caption>}<thead><tr>{headers.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className={cell !== null && cell !== undefined && highlightedValues.has(String(cell)) ? 'highlight-cell' : undefined}>{cell ?? <span className="muted">(tom)</span>}</td>)}</tr>)}</tbody></table></div>
}
