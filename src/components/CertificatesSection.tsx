import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, FileText, LayoutGrid, Search, Sparkles, X } from "lucide-react";
import FerrisWheelGallery from "./ui/ferris-wheel-gallery";
import "./certificates-section.css";

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
  year: string;
  publicId: string;
  url?: string;
  type: "image" | "pdf";
}

interface CertificatesData {
  cloudName: string;
  certificates: CertificateItem[];
}

const PAGE_SIZE = 6;

function getThumbUrl(cloudName: string, item: CertificateItem) {
  if (item.type === "pdf") {
    return `https://res.cloudinary.com/${cloudName}/image/upload/pg_1,f_auto,q_auto,w_600/${item.publicId}.jpg`;
  }
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,w_600/${item.publicId}`;
}

function getFullUrl(cloudName: string, item: CertificateItem) {
  if (item.url) return item.url;
  if (item.type === "pdf") {
    return `https://res.cloudinary.com/${cloudName}/image/upload/${item.publicId}`;
  }
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/${item.publicId}`;
}

function getPreviewUrl(cloudName: string, item: CertificateItem) {
  if (item.type === "pdf") {
    return `https://res.cloudinary.com/${cloudName}/image/upload/pg_1,f_auto,q_auto,w_1200/${item.publicId}.jpg`;
  }
  return item.url || `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/${item.publicId}`;
}

export default function CertificatesSection() {
  const [data, setData] = useState<CertificatesData>({
    cloudName: "w3hmkldn",
    certificates: [],
  });
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [active, setActive] = useState<CertificateItem | null>(null);
  const [viewMode, setViewMode] = useState<"wheel" | "grid">("wheel");
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/certificates.json", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: CertificatesData | null) => {
        if (!controller.signal.aborted && json?.certificates) {
          setData(json);
        }
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name !== "AbortError") {
          // Ignore fetch failure gracefully
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!active) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc" || e.code === "Escape") {
        e.preventDefault();
        setActive(null);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [active]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(data.certificates.map((c) => c.category).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b));
    return ["All", ...unique];
  }, [data.certificates]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.certificates.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.issuer.toLowerCase().includes(q) ||
        item.year.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [data.certificates, category, query]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const wheelItems = useMemo(
    () =>
      filtered.map((cert) => ({
        id: cert.id,
        src: getPreviewUrl(data.cloudName, cert),
        alt: cert.title,
        title: cert.title,
        year: cert.year,
        discipline: [cert.issuer, cert.category].filter(Boolean).join(" · "),
      })),
    [filtered, data.cloudName],
  );

  return (
    <section aria-label="Certificates" className="cert-section">
      <div className="cert-header">
        <div>
          <span className="mono cert-kicker">CERTIFICATES &amp; CREDENTIALS</span>
          <h2 aria-live="polite" aria-atomic="true" className="cert-heading">
            Verified Certificates ({filtered.length})
          </h2>
        </div>

        <div className="cert-controls">
          <div
            role="group"
            aria-label="Certificate view mode"
            className="cert-view-toggle"
          >
            <button
              type="button"
              onClick={() => setViewMode("wheel")}
              aria-pressed={viewMode === "wheel"}
              className="cert-view-btn"
            >
              <Sparkles size={14} aria-hidden="true" />
              Ferris Wheel
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className="cert-view-btn"
            >
              <LayoutGrid size={14} aria-hidden="true" />
              Grid View
            </button>
          </div>

          <div className="cert-search-wrap">
            <Search size={16} className="cert-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search title, issuer, year..."
              aria-label="Search certificates"
              className="cert-search-input"
            />
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter certificates by category"
        className="cert-categories"
      >
        {categories.map((cat) => {
          const isActive = cat === category;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setCategory(cat);
                setVisibleCount(PAGE_SIZE);
              }}
              className="cert-cat-pill"
            >
              {cat}
            </button>
          );
        })}
      </div>

      {viewMode === "wheel" ? (
        <FerrisWheelGallery
          key={`${category}-${query}`}
          items={wheelItems}
          defaultActive={0}
        />
      ) : (
        <>
          {visible.length === 0 ? (
            <p className="cert-empty">No certificates match your filter.</p>
          ) : (
            <div className="cert-grid">
              {visible.map((item) => (
                <article key={item.id} className="cert-card">
                  <button
                    type="button"
                    className="cert-card-trigger"
                    onClick={() => setActive(item)}
                    aria-label={`Preview ${item.title}`}
                  >
                    <div className="cert-card-thumb">
                      <img
                        src={getThumbUrl(data.cloudName, item)}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="cert-card-img"
                      />
                      {item.type === "pdf" && (
                        <span className="cert-pdf-badge">
                          <FileText size={12} aria-hidden="true" /> PDF
                        </span>
                      )}
                    </div>
                    <div className="cert-card-body">
                      <div className="mono cert-card-meta">
                        {item.category} · {item.year}
                      </div>
                      <h3 className="cert-card-title">{item.title}</h3>
                      <p className="cert-card-issuer">{item.issuer}</p>
                    </div>
                  </button>
                  <div className="cert-card-footer">
                    <a
                      href={getFullUrl(data.cloudName, item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-card-link"
                    >
                      View <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          {hasMore && (
            <div className="cert-load-more-wrap">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="cert-load-more"
              >
                Load more ({filtered.length - visible.length} remaining)
              </button>
            </div>
          )}

          {active &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                role="dialog"
                aria-modal="true"
                aria-label={active.title}
                onClick={() => setActive(null)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" || e.key === "Esc" || e.code === "Escape") {
                    e.preventDefault();
                    setActive(null);
                  }
                }}
                className="cert-modal-backdrop"
              >
                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label="Close certificate preview"
                  onClick={() => setActive(null)}
                  className="cert-modal-close"
                >
                  <X size={20} aria-hidden="true" />
                </button>
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="cert-modal-frame"
                >
                  <img
                    src={getPreviewUrl(data.cloudName, active)}
                    alt={active.title}
                    className="cert-modal-img"
                  />
                </div>
              </div>,
              document.body,
            )}
        </>
      )}
    </section>
  );
}
