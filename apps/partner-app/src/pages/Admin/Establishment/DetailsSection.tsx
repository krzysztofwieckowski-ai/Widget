import { useState } from 'react';
import type { Company, EstablishmentInput } from '../../../types';
import type { MvpText } from '../../../i18n';
import EstablishmentForm from '../Establishments/EstablishmentForm';
import { PencilIcon } from '../../../components/icons';

type DetailsSectionProps = {
  m: MvpText;
  company: Company;
  companies: Company[];
  onSave: (input: EstablishmentInput) => void;
};

/** Establishment data, read-only with an Edit button (MWA-688, BE MWA-711 / MWA-718). */
export default function DetailsSection({ m, company, companies, onSave }: DetailsSectionProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <section className="panel">
        <h2 className="panel-title">{m.editEstablishment}</h2>
        <EstablishmentForm
          m={m}
          companies={companies}
          company={company}
          onCancel={() => setEditing(false)}
          onSubmit={(input) => {
            onSave(input);
            setEditing(false);
          }}
        />
      </section>
    );
  }

  const optional = (value?: string) => value || m.dash;
  type Rows = [string, string, boolean?][];
  const groups: { title: string; parts: { subtitle?: string; rows: Rows }[] }[] = [
    {
      title: m.sectionEstablishment,
      parts: [
        {
          subtitle: m.sectionGeneral,
          rows: [
        [m.establishmentName, company.name],
        [m.laborOfficeId, company.laborOfficeId, true],
        [m.sequenceNumber, company.sequenceNumber, true],
        [m.website, company.website, true],
        [m.unn, optional(company.unn), true],
          ],
        },
        {
          subtitle: m.sectionAddress,
          rows: [
        [m.region, company.address.region],
        [m.city, company.address.city],
        [m.district, company.address.district],
        [m.street, company.address.street],
        [m.buildingNumber, company.address.buildingNumber, true],
        [m.secondaryNumber, optional(company.address.secondaryNumber), true],
        [m.postalCode, company.address.postalCode, true],
          ],
        },
      ],
    },
    {
      title: m.sectionResponsible,
      parts: [
        {
          rows: [
        [m.firstName, company.responsible.firstName],
        [m.lastName, company.responsible.lastName],
        [m.phone, company.responsible.phone, true],
        [m.email, company.responsible.email, true],
          ],
        },
      ],
    },
  ];

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">{m.tabDetails}</h2>
        <button type="button" className="button button--ghost button--small" onClick={() => setEditing(true)}>
          <PencilIcon />
          {m.edit}
        </button>
      </div>
      <div className="details-groups">
        {groups.map((group) => (
          <div key={group.title} className={`details-group${group.parts.length > 1 ? ' details-group--wide' : ''}`}>
            <h3 className="details-group-title">{group.title}</h3>
            <div className="details-parts">
              {group.parts.map((part, index) => (
                <div key={part.subtitle ?? index} className="details-part">
                  {part.subtitle && <h4 className="details-part-title">{part.subtitle}</h4>}
                  <dl className="details-dl">
                    {part.rows.map(([label, value, ltr]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{ltr ? <span dir="ltr">{value}</span> : value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
