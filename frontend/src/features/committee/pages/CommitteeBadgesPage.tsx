import { Award, Sparkles, TrendingUp } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import PageHeader from "../../../shared/components/PageHeader";
import {
  computeBadgeMilestones,
  getNextMilestoneInfo,
} from "../../../utils/caseHelpers";
import BadgeCard from "../components/BadgeCard";

export default function CommitteeBadgesPage() {
  const { studentsHelpedCount } = useSupport();
  const badges = computeBadgeMilestones(studentsHelpedCount);
  const earnedCount = badges.filter((b) => b.earned).length;
  const { nextBadge, remaining, progressPercent } =
    getNextMilestoneInfo(studentsHelpedCount);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="COMMITTEE RECOGNITION"
        title="Recognition & Badges"
        description="Milestones are earned strictly from resolved student support cases (10, 25, 50, and 100 students helped)."
      />

      <section className="surface-card recognition-summary-card">
        <div className="recognition-summary-stats">
          <div className="recognition-stat">
            <div className="metric-icon">
              <Award size={20} />
            </div>
            <div>
              <span>Total Students Helped</span>
              <strong>{studentsHelpedCount}</strong>
            </div>
          </div>

          <div className="recognition-stat">
            <div className="metric-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <span>Badges Earned</span>
              <strong>{earnedCount} / 4</strong>
            </div>
          </div>
        </div>

        <div className="recognition-next-box">
          <div className="recognition-next-head">
            <span>
              <TrendingUp size={15} />
              {nextBadge
                ? `Next Milestone: Badge ${nextBadge.tier} — ${nextBadge.title} (${nextBadge.milestone} students)`
                : "All Recognition Milestones Achieved!"}
            </span>
            <strong>
              {nextBadge
                ? `${remaining} more resolved case${remaining === 1 ? "" : "s"} needed`
                : "100+ Tier Reached"}
            </strong>
          </div>
          <div className="progress-track progress-track-lg">
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      <section className="badges-grid" aria-label="Milestone badges">
        {badges.map((badge) => (
          <BadgeCard
            key={badge.tier}
            badge={badge}
            studentsHelped={studentsHelpedCount}
          />
        ))}
      </section>
    </div>
  );
}
