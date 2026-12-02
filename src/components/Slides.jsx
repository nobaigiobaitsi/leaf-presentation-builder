import React, { useLayoutEffect, useRef } from 'react';
import { automaticCoverSummary, money } from '../lib/project.js';
import { fitSlideText } from '../lib/slideText.js';

const n = i => String(i + 1).padStart(2, '0');
function Cover({ project }) {
  const m = project.presentation;
  const logo = m.coverLogo ?? m.logo;
  const summary = m.coverSummary ?? automaticCoverSummary(project.properties);
  const footer = [m.coverBrand ?? m.brand, m.date].filter(Boolean).join(' · ');
  return (
    <div className="cover-content" data-fit>
      {logo && <img className="brand-logo" src={logo} alt="Λογότυπο εξωφύλλου" />}
      {m.coverHeading && <div className="eyebrow">{m.coverHeading}</div>}
      {m.title && <h1>{m.title}</h1>}
      {m.subtitle && <p className="cover-sub">{m.subtitle}</p>}
      {summary && <div className="price-range">{summary}</div>}
      {footer && <div className="cover-bottom">{footer}</div>}
    </div>
  );
}
export function Slide({ page, project, number }) {
  const m = project.presentation,
    p = page.property;
  const slideRef = useRef(null);
  const coverProject = page.type === 'cover' ? project : null;
  useLayoutEffect(() => {
    fitSlideText(slideRef.current);
  }, [coverProject, project.presentation, p, page.type, page.description, page.features,
    page.items, page.detailPage, page.photoPage, page.photos?.length]);
  const isFirstDetail = page.type === 'property' && page.detailPage === 1;
  const isPhotoPage = page.type === 'photos';
  const title =
    page.type === 'comparison'
      ? 'Στοιχεία & τιμολόγηση'
      : isPhotoPage
        ? p.isRender
          ? 'Ενδεικτικές 3D απεικονίσεις'
          : 'Οι χώροι του ακινήτου'
        : p?.title;
  const kicker =
    page.type === 'comparison'
      ? 'ΣΥΓΚΡΙΤΙΚΗ ΕΙΚΟΝΑ'
      : `ΑΚΙΝΗΤΟ ${n(page.index)} · ${p?.area || ''}${page.detailPage > 1 ? ' · ΣΥΝΕΧΕΙΑ' : ''}`;
  const layout = isPhotoPage ? 'photo-slide'
    : ['cover', 'closing'].includes(page.type) ? 'dark-slide' : 'details-slide';
  return (
    <article ref={slideRef} className={`slide ${layout}`}
      data-first-property={isFirstDetail ? p.id : undefined}>
      {page.type === 'cover' ? (
        <Cover project={project} />
      ) : page.type === 'closing' ? (
        <div className="closing-content" data-fit>
          {m.logo && <img className="brand-logo" src={m.logo} alt="Λογότυπο" />}
          <h1>Ευχαριστούμε</h1>
          <p>Επικοινωνήστε μαζί μας για πληροφορίες και προγραμματισμό επισκέψεων.</p>
          <div className="contacts">
            <div>{m.email}</div>
            <div>{m.phone && `WhatsApp / Viber: ${m.phone}`}</div>
            <div>{m.website}</div>
          </div>
          <div className="cover-bottom">{m.brand}</div>
        </div>
      ) : (
        <>
          <header className="slide-header">
            <div className="eyebrow">{kicker}</div>
            {(!isPhotoPage || page.photoPage === 1) && <h2>{title}</h2>}
          </header>
          {page.type === 'comparison' && (
            <div className="comparison-space" data-fit>
              <table className="comparison">
                <thead>
                  <tr>
                    {['#', 'ΠΕΡΙΟΧΗ', 'Τ.Μ.', 'ΟΡΟΦΟΣ', 'Υ/Δ', 'ΤΙΜΗ'].map(label => (
                      <th key={label} scope="col">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.items.map((p, i) => (
                    <tr key={p.id}>
                      <td>{n(page.offset + i)}</td>
                      <td>{p.area}</td>
                      <td>{p.sqm || '—'}</td>
                      <td>{p.floor || '—'}</td>
                      <td>{p.bedrooms || '—'}</td>
                      <td>{money(p.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {isFirstDetail && (
            <div className="metrics">
              {[
                ['ΤΙΜΗ', money(p.price), 'Τιμή πώλησης'],
                [
                  'ΕΜΒΑΔΟΝ',
                  `${p.sqm || '—'} τ.μ.`,
                  p.sqm > 0 && p.price !== '' ? `${money(p.price / p.sqm)} / τ.μ.` : ''
                ],
                [
                  'ΟΡΟΦΟΣ',
                  p.floor || '—',
                  `${p.bedrooms || '—'} ${p.bedrooms === '1' ? 'υπνοδωμάτιο' : 'υπνοδωμάτια'}`
                ],
                ['ΚΑΤΑΣΚΕΥΗ', p.year || '—', p.energy ? `Ενεργειακή κλάση ${p.energy}` : '']
              ].map(([k, v, s]) => (
                <div key={k} data-fit>
                  <label>{k}</label>
                  <strong>{v}</strong>
                  <small>{s}</small>
                </div>
              ))}
            </div>
          )}
          {page.type === 'property' && (
            <>
              <div className="property-columns">
                {page.description && (
                  <section>
                    <h4>ΠΕΡΙΓΡΑΦΗ ΑΚΙΝΗΤΟΥ</h4>
                    <div className="description-space" data-fit>
                      <p>{page.description}</p>
                    </div>
                  </section>
                )}
                {page.features.length > 0 && (
                  <section>
                    <h4>ΧΑΡΑΚΤΗΡΙΣΤΙΚΑ & ΠΑΡΟΧΕΣ</h4>
                    <div className="features-space" data-fit>
                      <ul>
                        {page.features.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}
              </div>
              {isFirstDetail && p.note && <div className="property-note">{p.note}</div>}
            </>
          )}
          {isPhotoPage && (
            <div className={`gallery count-${page.photos.length}`}>
              {page.photos.map(ph => {
                const caption = p.isRender && !ph.caption.includes('3D')
                  ? [ph.caption, '3D απεικόνιση'].filter(Boolean).join(' · ')
                  : ph.caption;
                return (
                  <figure key={ph.id}>
                    <img
                      src={ph.src}
                      alt={ph.caption || p.title}
                      onLoad={e => {
                        const img = e.currentTarget;
                        img.style.setProperty('--photo-ratio', img.naturalWidth / img.naturalHeight);
                      }}
                    />
                    {caption && <figcaption data-fit>{caption}</figcaption>}
                  </figure>
                );
              })}
            </div>
          )}
          <footer className="slide-footer">
            <span>{m.brand} · Επιλεγμένα Ακίνητα</span>
            <span>{number}</span>
          </footer>
        </>
      )}
    </article>
  );
}
export function PrintDeck({ project, pages }) {
  return (
    <div className="print-deck">
      {pages.map((page, i) => (
        <Slide key={i} page={page} project={project} number={i + 1} />
      ))}
    </div>
  );
}
