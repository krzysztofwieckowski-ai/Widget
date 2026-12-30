import { useMemo, useRef, useState } from 'react';
import type { Company, Language } from '../../../types';
import type { MvpText } from '../../../i18n';
import { displayName } from '../../../utils/format';
import { paginate } from '../../../utils/panel';
import Pagination from '../../../components/Pagination/Pagination';
import Pill from '../../../components/Pill/Pill';
import { PlusIcon, SearchIcon } from '../../../components/icons';

const PAGE_SIZE = 10;

type EstablishmentsPageProps = {
  m: MvpText;
  language: Language;
  companies: Company[];
  onAdd: () => void;
  onOpen: (id: string) => void;
};

/** Establishments list – the Admin's default page after login (MWA-675, BE MWA-711). */
export default function EstablishmentsPage({ m, language, companies, onAdd, onOpen }: EstablishmentsPageProps) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  // Newest first; search by name, Labor office ID, sequence number and contact e-mail.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...companies].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (!q) return sorted;
    return sorted.filter((c) =>
      [c.name, c.nameAr ?? '', c.laborOfficeId, c.sequenceNumber, c.responsible.email].some((value) =>
        value.toLowerCase().includes(q),
      ),
    );
  }, [companies, query]);

  const { pageItems, pageCount, current } = paginate(filtered, page, PAGE_SIZE);


  // Text in the table can be selected and copied: a click that ends a text selection (mouse moved while pressed,
  // or text is selected) does not open the establishment.
  const pressedAt = useRef<{ x: number; y: number } | null>(null);
  const openUnlessSelecting = (id: string, event?: { clientX: number; clientY: number }) => {
    const start = pressedAt.current;
    const dragged = Boolean(start && event && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4);
    if (dragged || window.getSelection()?.toString().trim()) return;
    onOpen(id);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title" tabIndex={-1} data-page-heading>
            {m.establishments}
          </h1>
          <p className="muted">{m.establishmentsCount(companies.length)}</p>
        </div>
        <button type="button" className="button button--primary" onClick={onAdd}>
          <PlusIcon />
          {m.addEstablishment}
        </button>
      </div>

      {companies.length === 0 ? (
        <section className="panel empty-panel">
          <p>{m.noEstablishments}</p>
          <button type="button" className="button button--primary" onClick={onAdd}>
            <PlusIcon />
            {m.addEstablishment}
          </button>
        </section>
      ) : (
        <section className="panel">
          <div className="search-box">
            <SearchIcon />
            <input
              className="text-input text-input--search"
              type="search"
              aria-label={m.searchEstablishments}
              placeholder={m.searchEstablishments}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>

          {filtered.length === 0 ? (
            <p className="muted empty-text">{m.noResults}</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table data-table--clickable data-table--fit">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '18%' }}>{m.name}</th>
                    <th scope="col">{m.laborOfficeSequence}</th>
                    <th scope="col">{m.contactEmail}</th>
                    <th scope="col">{m.contactPhone}</th>
                    <th scope="col">{m.website}</th>
                    <th scope="col">{m.serviceStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((company) => (
                    <tr
                      key={company.id}
                      onMouseDown={(event) => (pressedAt.current = { x: event.clientX, y: event.clientY })}
                      onClick={(event) => openUnlessSelecting(company.id, event)}
                    >
                      <td>
                        <button
                          type="button"
                          className="table-link"
                          onClick={(event) => {
                            event.stopPropagation();
                            openUnlessSelecting(company.id, event.detail === 0 ? undefined : event);
                          }}
                        >
                          {displayName(company, language)}
                        </button>
                      </td>
                      <td>
                        <span dir="ltr" className="tabular">
                          {company.laborOfficeId}–{company.sequenceNumber}
                        </span>
                      </td>
                      <td>
                        <span dir="ltr">{company.responsible.email}</span>
                      </td>
                      <td>
                        <span dir="ltr">{company.responsible.phone}</span>
                      </td>
                      <td>
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noreferrer"
                          dir="ltr"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {company.website.replace(/^https:\/\//, '')}
                        </a>
                      </td>
                      <td>
                        <Pill tone={company.active ? 'green' : 'grey'}>{company.active ? m.active : m.deactivated}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination m={m} page={current} pageCount={pageCount} onChange={setPage} />
        </section>
      )}
    </div>
  );
}
