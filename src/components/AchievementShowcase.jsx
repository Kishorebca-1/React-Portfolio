import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Code2,
  GraduationCap,
  Lightbulb,
  Medal,
  Trophy,
  Users,
} from "lucide-react";

const icons = {
  certificate: Award,
  diploma: Medal,
  course: BookOpenCheck,
  innovation: Lightbulb,
  award: Trophy,
  event: Users,
};

export default function AchievementShowcase({ achievements }) {
  const reduceMotion = useReducedMotion();

  return (
    <ul
      className="achievement-showcase"
      aria-label="Achievements and certifications"
    >
      {achievements.map((item, index) => {
        const Icon = icons[item.kind] || Code2;
        return (
          <motion.li
            className={`achievement-tile achievement-${item.tone}`}
            key={item.title}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{
              duration: reduceMotion ? 0 : 0.48,
              delay: reduceMotion ? 0 : (index % 3) * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="achievement-tile-top">
              <span className="achievement-icon">
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <span className="achievement-kind">{item.label}</span>
              <span className="achievement-number mono">0{index + 1}</span>
            </div>
            <div className="achievement-tile-copy">
              <h2>{item.title}</h2>
              <p className="achievement-issuer">{item.issuer}</p>
              <p className="achievement-description">{item.description}</p>
            </div>
            <div className="achievement-tile-bottom">
              <div className="achievement-tags">
                {item.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              {item.href && (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`View ${item.title}`}
                  className="achievement-link"
                >
                  View credential <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
