import type { MvpText } from '../../i18n';

type PaginationProps = { m: MvpText; page: number; pageCount: number; onChange: (page: number) => void };

export default function Pagination({ m, page, pageCount, onChange }: PaginationProps) {
  if (pageCount <= 1) return null;
  return (
    <nav className="pagination" aria-label={m.pageOf(page, pageCount)}>
      <button type="button" className="button button--ghost button--small" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {m.previous}
      </button>
      <span className="pagination-info">{m.pageOf(page, pageCount)}</span>
      <button
        type="button"
        className="button button--ghost button--small"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        {m.next}
      </button>
    </nav>
  );
}
