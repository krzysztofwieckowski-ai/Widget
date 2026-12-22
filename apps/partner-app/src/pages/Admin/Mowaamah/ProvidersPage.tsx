import { useMemo, useState } from 'react';
import type { Language } from '../../../types';
import type { MvpText } from '../../../i18n';
import { providers, type SupportType } from '../../../mock/mowaamah';
import { formatDate } from '../../../utils/format';
import { paginate } from '../../../utils/panel';
import Pagination from '../../../components/Pagination/Pagination';
import Notice from '../../../components/Notice/Notice';
import { SearchIcon } from '../../../components/icons';

const PAGE_SIZE = 10;

type Filter = 'ALL' | SupportType;

/** Translators and volunteers of the Mowaamah app, read-only (MWA-650, BE MWA-714). */
export default function ProvidersPage({ m, language }: { m: MvpText; language: Language }) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return providers
      .filter((p) => filter === 'ALL' || p.supportTypes.includes(filter))
      .filter((p) => !q || [p.fullName, p.fullNameAr, p.nationalId, p.phone].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  }, [filter, query]);

  const { pageItems, pageCount, current } = paginate(rows, page, PAGE_SIZE);
  const filters: { id: Filter; label: string }[] = [
    { id: 'ALL', label: m.allSupportTypes },
    { id: 'SIGN_LANGUAGE', label: m.supportTypes.SIGN_LANGUAGE },
    { id: 'VISUAL_GUIDE', label: m.supportTypes.VISUAL_GUIDE },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title" tabIndex={-1} data-page-heading>
            {m.providers}
          </h1>
          <p className="muted">{m.providersIntro}</p>
        </div>
      </div>

      <Notice>{m.assignmentOnHold}</Notice>

      <section className="panel">
        <div className="list-toolbar">
          <div className="segmented" role="group" aria-label={m.supportType}>
            {filters.map((option) => (
              <button
                key={option.id}
                type="button"
                className="segmented-button"
                aria-pressed={filter === option.id}
                onClick={() => {
                  setFilter(option.id);
                  setPage(1);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="search-box">
            <SearchIcon />
            <input
              className="text-input text-input--search"
              type="search"
              aria-label={m.searchProviders}
              placeholder={m.searchProviders}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="muted empty-text">{m.noResults}</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">{m.volunteerName}</th>
                  <th scope="col">{m.nationalIdIqama}</th>
                  <th scope="col">{m.phone}</th>
                  <th scope="col">{m.supportType}</th>
                  <th scope="col">{m.registrationDate}</th>
                  <th scope="col">{m.gender}</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((p) => (
                  <tr key={p.id}>
                    <td>{language === 'ar' ? p.fullNameAr : p.fullName}</td>
                    <td>
                      <span dir="ltr">{p.nationalId}</span>
                    </td>
                    <td>
                      <span dir="ltr">{p.phone}</span>
                    </td>
                    <td>{p.supportTypes.map((type) => m.supportTypes[type]).join(language === 'ar' ? '، ' : ', ')}</td>
                    <td>{formatDate(p.registeredAt, language)}</td>
                    <td>{m.genders[p.gender]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination m={m} page={current} pageCount={pageCount} onChange={setPage} />
      </section>
    </div>
  );
}
