import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, FileText, LayoutGrid, Search, Sparkles, X } from "lucide-react";
import FerrisWheelGallery from "./ui/ferris-wheel-gallery";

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

  useEffect(() => {
    fetch("/certificates.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: CertificatesData | null) => {
        if (json?.certificates) setData(json);
      })
      .catch(() => {});
  }, []);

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
    <section
      aria-label="Certificates"
      style={{ marginTop: "48px" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        <div>
          <span className="mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
            CERTIFICATES &amp; CREDENTIALS
          </span>
          <h2 aria-live="polite" aria-atomic="true" style={{ margin: "4px 0 0", fontSize: "1.5rem" }}>
            Verified Certificates ({filtered.length})
          </h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div
            role="group"
            aria-label="Certificate view mode"
            style={{
              display: "inline-flex",
              padding: "3px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.04)",
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode("wheel")}
              aria-pressed={viewMode === "wheel"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "none",
                background: viewMode === "wheel" ? "var(--accent-color, #38bdf8)" : "transparent",
                color: viewMode === "wheel" ? "#0b0f17" : "inherit",
                fontWeight: viewMode === "wheel" ? 600 : 400,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              <Sparkles size={14} />
              Ferris Wheel
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "none",
                background: viewMode === "grid" ? "var(--accent-color, #38bdf8)" : "transparent",
                color: viewMode === "grid" ? "#0b0f17" : "inherit",
                fontWeight: viewMode === "grid" ? 600 : 400,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              <LayoutGrid size={14} />
              Grid View
            </button>
          </div>

          <div style={{ position: "relative", minWidth: "240px", flex: "0 1 300px" }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                opacity: 0.6,
                pointerEvents: "none",
              }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search title, issuer, year..."
              aria-label="Search certificates"
              style={{
                width: "100%",
                padding: "9px 12px 9px 36px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.14)",
                background: "rgba(255,255,255,0.04)",
                color: "inherit",
                fontSize: "0.875rem",
              }}
            />
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter certificates by category"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "24px",
        }}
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
              style={{
                padding: "6px 14px",
                borderRadius: "999px",
                border: isActive
                  ? "1px solid currentColor"
                  : "1px solid rgba(255,255,255,0.14)",
                background: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                color: "inherit",
                fontSize: "0.82rem",
                fontWeight: isActive ? 600 : 400,
                cursor: "pointer",
              }}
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
        <p style={{ opacity: 0.7, padding: "24px 0" }}>
          No certificates match your filter.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "18px",
          }}
        >
          {visible.map((item) => (
            <article
              key={item.id}
              onClick={() => setActive(item)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActive(item);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`View ${item.title}`}
              style={{
                borderRadius: "16px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.03)",
                overflow: "hidden",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  aspectRatio: "16 / 10",
                  background: "#111622",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <img
                  src={getThumbUrl(data.cloudName, item)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                {item.type === "pdf" && (
                  <span
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "3px 8px",
                      borderRadius: "999px",
                      background: "rgba(12,18,32,0.82)",
                      color: "#fff",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                    }}
                  >
                    <FileText size={12} /> PDF
                  </span>
                )}
              </div>
              <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", flex: 1 }}>
                <div
                  className="mono"
                  style={{ fontSize: "0.72rem", opacity: 0.65, marginBottom: "4px" }}
                >
                  {item.category} · {item.year}
                </div>
                <h3 style={{ margin: 0, fontSize: "1rem", lineHeight: 1.35 }}>
                  {item.title}
                </h3>
                <p style={{ margin: "4px 0 12px", fontSize: "0.84rem", opacity: 0.72 }}>
                  {item.issuer}
                </p>
                <a
                  href={getFullUrl(data.cloudName, item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    marginTop: "auto",
                    alignSelf: "flex-start",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "6px 12px",
                    borderRadius: "999px",
                    border: "1px solid rgba(255,255,255,0.2)",
                    background: "rgba(255,255,255,0.06)",
                    color: "inherit",
                    textDecoration: "none",
                    fontSize: "0.78rem",
                    fontWeight: 500,
                  }}
                >
                  View <ExternalLink size={12} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {hasMore && (
        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            style={{
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.22)",
              background: "transparent",
              color: "inherit",
              fontSize: "0.875rem",
              cursor: "pointer",
            }}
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
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "rgba(6, 9, 16, 0.92)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
            }}
          >
            <button
              type="button"
              aria-label="Close certificate preview"
              onClick={() => setActive(null)}
              style={{
                position: "fixed",
                top: "20px",
                right: "24px",
                zIndex: 10000,
                width: "42px",
                height: "42px",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(15, 20, 32, 0.88)",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "94vw",
                maxHeight: "90vh",
                borderRadius: "14px",
                overflow: "hidden",
                boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
              }}
            >
              <img
                src={getPreviewUrl(data.cloudName, active)}
                alt={active.title}
                style={{
                  maxHeight: "88vh",
                  maxWidth: "92vw",
                  objectFit: "contain",
                  background: "#090d16",
                  display: "block",
                }}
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
