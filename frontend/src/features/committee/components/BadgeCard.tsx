import { Award, Crown, HeartHandshake, Lock, ShieldCheck } from "lucide-react";
import type { BadgeMilestone } from "../../../types/support";

const TIER_ICONS = [HeartHandshake, ShieldCheck, Award, Crown];

export default function BadgeCard({
  badge,
  studentsHelped,
}: {
  badge: BadgeMilestone;
  studentsHelped: number;
}) {
  const Icon = TIER_ICONS[badge.tier - 1] ?? Award;
  const pct = Math.min(100, Math.round((studentsHelped / badge.milestone) * 100));

  return (
    <article
      className={`surface-card badge-milestone-card ${
        badge.earned ? `badge-earned tier-${badge.tier}` : "badge-locked"
      }`}
    >
      <div className="badge-card-top">
        <div className="badge-emblem">
          <Icon size={26} />
        </div>
        <span className={`badge-state-pill ${badge.earned ? "earned" : "locked"}`}>
          {badge.earned ? (
            "Earned"
          ) : (
            <>
              <Lock size={12} /> Locked
            </>
          )}
        </span>
      </div>

      <div className="badge-card-body">
        <span className="eyebrow">BADGE {badge.tier}</span>
        <h3>{badge.title}</h3>
        <p>{badge.description}</p>
      </div>

      <div className="badge-card-footer">
        <div className="badge-progress-labels">
          <strong>{badge.milestone} Students Helped</strong>
          <span>
            {Math.min(studentsHelped, badge.milestone)} / {badge.milestone}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </article>
  );
}
