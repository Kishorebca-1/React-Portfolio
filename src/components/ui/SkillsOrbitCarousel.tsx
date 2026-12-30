import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Sparkles,
  Search,
  Pause,
  Play,
} from "lucide-react";
import "./skills-orbit-carousel.css";

export interface OrbitSkillItem {
  id: string;
  name: string;
  category: string;
  logo?: string; // resolves to `/images/tech-stack/${logo}.svg`
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  detail?: string;
}

export interface SkillsOrbitCarouselProps {
  items: OrbitSkillItem[];
  categories: string[];
  className?: string;
}

type Breakpoint = "xs" | "sm" | "md" | "lg";

interface ResponsiveConfig {
  breakpoint: Breakpoint;
  containerRadius: number;
  profileSize: number;
  cardWidth: number;
  maxRingNodes: number;
}

function getResponsiveConfig(width: number): ResponsiveConfig {
  if (width < 380) {
    return {
      breakpoint: "xs",
      containerRadius: 112,
      profileSize: 36,
      cardWidth: 164,
      maxRingNodes: 8,
    };
  }
  if (width < 480) {
    return {
      breakpoint: "xs",
      containerRadius: 144,
      profileSize: 42,
      cardWidth: 192,
      maxRingNodes: 8,
    };
  }
  if (width < 768) {
    return {
      breakpoint: "sm",
      containerRadius: 178,
      profileSize: 48,
      cardWidth: 224,
      maxRingNodes: 10,
    };
  }
  if (width < 1024) {
    return {
      breakpoint: "md",
      containerRadius: 218,
      profileSize: 54,
      cardWidth: 256,
      maxRingNodes: 12,
    };
  }
  return {
    breakpoint: "lg",
    containerRadius: 248,
    profileSize: 60,
    cardWidth: 280,
    maxRingNodes: 12,
  };
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState<number>(() =>
    typeof window !== "undefined" ? Math.max(260, window.innerWidth - 32) : 1200
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = (next: number) => {
      if (next > 0) setWidth(Math.floor(next));
    };

    update(el.clientWidth);

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) update(entry.contentRect.width);
      });
      ro.observe(el);
      return () => ro.disconnect();
    }

    const onResize = () => update(el.clientWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [ref]);

  return width;
}

interface SkillGlyphProps {
  item: OrbitSkillItem;
  size: number;
  className?: string;
}

function SkillGlyph({ item, size, className = "" }: SkillGlyphProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item.logo]);

  if (item.logo && !imgFailed) {
    return (
      <img
        src={`/images/tech-stack/${item.logo}.svg`}
        alt={item.name}
        width={size}
        height={size}
        className={`soc-glyph-img ${className}`}
        draggable={false}
        loading="lazy"
        onError={() => setImgFailed(true)}
      />
    );
  }

  if (item.icon) {
    const IconComponent = item.icon;
    return <IconComponent size={size} className={`soc-glyph-icon ${className}`} />;
  }

  return <Layers size={size} className={`soc-glyph-icon ${className}`} />;
}

export function SkillsOrbitCarousel({
  items,
  categories,
  className = "",
}: SkillsOrbitCarouselProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const availableWidth = useContainerWidth(stageWrapRef);
  const responsive = useMemo(
    () => getResponsiveConfig(availableWidth),
    [availableWidth]
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const normalizedCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const cat of categories) {
      if (cat && cat !== "All" && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: items.length };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.detail ? item.detail.toLowerCase().includes(query) : false)
      );
    });
  }, [items, selectedCategory, searchQuery]);

  // Reset activeIndex safely whenever filter or category changes
  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategory, searchQuery]);

  const safeActiveIndex =
    filteredItems.length > 0
      ? Math.min(activeIndex, filteredItems.length - 1)
      : 0;

  const activeItem = filteredItems[safeActiveIndex] ?? null;

  // Paginate ring smoothly when filteredItems exceeds maxRingNodes so badges never collide
  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / responsive.maxRingNodes)
  );
  const currentPage = Math.floor(safeActiveIndex / responsive.maxRingNodes);
  const pageStart = currentPage * responsive.maxRingNodes;
  const ringItems = useMemo(
    () => filteredItems.slice(pageStart, pageStart + responsive.maxRingNodes),
    [filteredItems, pageStart, responsive.maxRingNodes]
  );
  const localActiveIndex = safeActiveIndex - pageStart;

  const baseProfileSize =
    ringItems.length > 10
      ? Math.max(36, responsive.profileSize - 4)
      : responsive.profileSize;

  const stagePad = availableWidth < 400 ? 14 : 24;
  const maxRadius = Math.max(
    84,
    Math.floor(availableWidth / 2 - baseProfileSize / 2 - stagePad)
  );
  const containerRadius = Math.min(responsive.containerRadius, maxRadius);
  const effectiveProfileSize =
    containerRadius < 120 ? Math.min(baseProfileSize, 36) : baseProfileSize;
  const stageSize = (containerRadius + effectiveProfileSize / 2 + stagePad) * 2;
  const orbitDiameter = containerRadius * 2;
  const effectiveCardWidth = Math.min(
    responsive.cardWidth,
    Math.max(148, Math.floor(containerRadius * 1.48))
  );
  const isNarrowCard = effectiveCardWidth <= 210;

  const handleNext = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % filteredItems.length);
  }, [filteredItems.length]);

  const handlePrev = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setActiveIndex(
      (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const handleSelectCategory = useCallback((cat: string) => {
    setSelectedCategory(cat);
    setActiveIndex(0);
  }, []);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
      setActiveIndex(0);
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setSelectedCategory("All");
    setSearchQuery("");
    setActiveIndex(0);
  }, []);

  // Auto-rotation every 5000ms (pauses on hover or explicit pause)
  useEffect(() => {
    if (isHovered || isPaused || filteredItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isHovered, isPaused, filteredItems.length]);

  // Scoped ArrowLeft / ArrowRight keyboard navigation when the carousel has focus
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev]
  );

  const angleStep = ringItems.length > 0 ? 360 / ringItems.length : 0;
  const formatIndex = (n: number) => String(n + 1).padStart(2, "0");
  const formatTotal = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`soc-root soc-bp-${responsive.breakpoint} ${className}`.trim()}
    >
      {/* Top Filter & Search Bar */}
      <div className="soc-toolbar">
        <div
          className="soc-categories"
          role="group"
          aria-label="Filter skills by category"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === "All"}
            className={`soc-pill ${selectedCategory === "All" ? "is-active" : ""}`}
            onClick={() => handleSelectCategory("All")}
          >
            <Layers size={13} className="soc-pill-icon" />
            <span>All</span>
            <span className="soc-pill-count">{categoryCounts.All ?? 0}</span>
          </button>

          {normalizedCategories.map((cat) => {
            const count = categoryCounts[cat] ?? 0;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                className={`soc-pill ${isSelected ? "is-active" : ""}`}
                onClick={() => handleSelectCategory(cat)}
              >
                <span>{cat}</span>
                <span className="soc-pill-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="soc-search-wrap">
          <Search size={15} className="soc-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search skills or tools..."
            aria-label="Search skills"
            className="soc-search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="soc-search-clear"
              onClick={() => {
                setSearchQuery("");
                setActiveIndex(0);
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Main Orbital Stage */}
      {filteredItems.length === 0 ? (
        <div className="soc-empty">
          <div className="soc-empty-icon">
            <Search size={22} />
          </div>
          <h3 className="soc-empty-title">No matching skills found</h3>
          <p className="soc-empty-text">
            Try a different keyword or switch back to all categories.
          </p>
          <button
            type="button"
            className="soc-reset-btn"
            onClick={handleResetFilters}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div
            ref={stageWrapRef}
            className="soc-stage-wrap"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div
              className="soc-stage"
              style={{
                width: `${stageSize}px`,
                height: `${stageSize}px`,
              }}
            >
              {/* Ambient center glow */}
              <div
                className="soc-ambient-glow"
                style={{
                  width: `${orbitDiameter * 0.85}px`,
                  height: `${orbitDiameter * 0.85}px`,
                }}
                aria-hidden="true"
              />

              {/* Subtle dashed orbital track ring */}
              <div
                className="soc-orbit-track"
                style={{
                  width: `${orbitDiameter}px`,
                  height: `${orbitDiameter}px`,
                }}
                aria-hidden="true"
              />

              {/* Inner subtle guide ring */}
              <div
                className="soc-orbit-inner-ring"
                style={{
                  width: `${orbitDiameter * 0.72}px`,
                  height: `${orbitDiameter * 0.72}px`,
                }}
                aria-hidden="true"
              />

              {/* Orbiting Skill Badges */}
              {ringItems.map((item, idx) => {
                const rotation = (idx - localActiveIndex) * angleStep;
                const isActive = idx === localActiveIndex;
                const glyphSize = Math.round(effectiveProfileSize * 0.5);

                return (
                  <motion.div
                    key={item.id}
                    className={`soc-node-orbit ${isActive ? "is-active" : ""}`}
                    style={{
                      width: `${effectiveProfileSize}px`,
                      height: `${effectiveProfileSize}px`,
                      marginLeft: `${-effectiveProfileSize / 2}px`,
                      marginTop: `${-effectiveProfileSize / 2}px`,
                      zIndex: isActive ? 25 : 12,
                    }}
                    initial={false}
                    animate={{
                      transform: `rotate(${rotation}deg) translateY(-${containerRadius}px)`,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 150,
                      damping: 20,
                    }}
                  >
                    <motion.div
                      className="soc-node-upright"
                      initial={false}
                      animate={{ rotate: -rotation }}
                      transition={{
                        type: "spring",
                        stiffness: 150,
                        damping: 20,
                      }}
                    >
                      <button
                        type="button"
                        className={`soc-node-btn ${isActive ? "is-active" : ""}`}
                        onClick={() => setActiveIndex(pageStart + idx)}
                        aria-label={`Focus ${item.name} (${item.category})`}
                        aria-pressed={isActive}
                        title={item.name}
                      >
                        <SkillGlyph item={item} size={glyphSize} />
                        <span className="soc-node-tooltip" aria-hidden="true">
                          {item.name}
                        </span>
                      </button>
                    </motion.div>
                  </motion.div>
                );
              })}

              {/* Center Active Skill Card */}
              <div
                className="soc-center-slot"
                style={{ width: `${effectiveCardWidth}px` }}
              >
                <AnimatePresence mode="wait">
                  {activeItem && (
                    <motion.div
                      key={activeItem.id}
                      className={`soc-card ${isNarrowCard ? "is-narrow-card" : ""}`.trim()}
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.92, y: -10 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 25,
                      }}
                    >
                      {/* Floating circular icon badge */}
                      <div className="soc-card-badge">
                        <SkillGlyph item={activeItem} size={28} />
                      </div>

                      <div className="soc-card-body">
                        <span className="soc-card-category">
                          <Sparkles size={11} aria-hidden="true" />
                          <span>{activeItem.category}</span>
                        </span>

                        <h3 className="soc-card-title">{activeItem.name}</h3>

                        {activeItem.detail && (
                          <p className="soc-card-detail">{activeItem.detail}</p>
                        )}
                      </div>

                      <div className="soc-card-footer">
                        <span className="soc-card-counter">
                          {formatIndex(safeActiveIndex)} /{" "}
                          {formatTotal(filteredItems.length)}
                        </span>

                        <div className="soc-card-controls">
                          <button
                            type="button"
                            className="soc-ctrl-btn"
                            onClick={handlePrev}
                            disabled={filteredItems.length <= 1}
                            aria-label="Previous skill"
                          >
                            <ChevronLeft size={16} />
                          </button>

                          <button
                            type="button"
                            className={`soc-ctrl-btn soc-ctrl-pause ${
                              isPaused ? "is-paused" : ""
                            }`}
                            onClick={() => setIsPaused((p) => !p)}
                            disabled={filteredItems.length <= 1}
                            aria-label={
                              isPaused
                                ? "Resume auto-rotation"
                                : "Pause auto-rotation"
                            }
                            title={
                              isPaused
                                ? "Resume auto-rotation"
                                : "Pause auto-rotation"
                            }
                          >
                            {isPaused ? <Play size={14} /> : <Pause size={14} />}
                          </button>

                          <button
                            type="button"
                            className="soc-ctrl-btn"
                            onClick={handleNext}
                            disabled={filteredItems.length <= 1}
                            aria-label="Next skill"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Progress Dots & Ring Pagination */}
          <div className="soc-bottom-bar">
            <div
              className="soc-dots"
              role="group"
              aria-label="Skills on current orbit ring"
            >
              {ringItems.map((item, idx) => {
                const isDotActive = idx === localActiveIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isDotActive}
                    aria-label={`Select ${item.name}`}
                    title={item.name}
                    className={`soc-dot ${isDotActive ? "is-active" : ""}`}
                    onClick={() => setActiveIndex(pageStart + idx)}
                  />
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="soc-ring-pager" aria-label="Orbit ring pages">
                <span className="soc-ring-label">
                  Ring {currentPage + 1} / {totalPages}
                </span>
                <div className="soc-ring-pills">
                  {Array.from({ length: totalPages }, (_, pageIdx) => {
                    const isCurrent = pageIdx === currentPage;
                    return (
                      <button
                        key={pageIdx}
                        type="button"
                        className={`soc-ring-pill ${isCurrent ? "is-active" : ""}`}
                        onClick={() =>
                          setActiveIndex(pageIdx * responsive.maxRingNodes)
                        }
                        aria-label={`View orbit ring ${pageIdx + 1}`}
                        aria-current={isCurrent ? "page" : undefined}
                      >
                        {pageIdx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="soc-hint">
              <span>Click any orbiting badge or use ← / → keys</span>
              <span className="soc-hint-dot" aria-hidden="true">
                ·
              </span>
              <span>
                {isPaused
                  ? "Rotation paused"
                  : isHovered
                    ? "Paused on hover"
                    : "Auto-orbit active"}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SkillsOrbitCarousel;
