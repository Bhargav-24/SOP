import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  FilePlus2,
  MessageCircleHeart,
  ShieldAlert,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import Modal from "../../../shared/components/Modal";
import { CASE_CATEGORIES } from "../../../types/support";
import type { CaseCategory } from "../../../types/support";

type RequestFormModalProps = {
  onClose: () => void;
  onOpenGuidance: () => void;
  onSuccess?: () => void;
};

export default function RequestFormModal({
  onClose,
  onOpenGuidance,
  onSuccess,
}: RequestFormModalProps) {
  const { studentActiveCases, createCase } = useSupport();

  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CaseCategory[]>([]);
  const [emergency, setEmergency] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const atCaseLimit = studentActiveCases.length >= 2;

  function toggleCategory(category: CaseCategory) {
    setError(null);
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (atCaseLimit) {
      setError(
        "You've reached the limit of 2 active cases. Close one to make a new request.",
      );
      return;
    }

    if (!description.trim()) {
      setError("Please write a short description of your issue.");
      return;
    }

    if (selectedCategories.length === 0) {
      setError("Please select at least one relevant category tag.");
      return;
    }

    if (emergency === null) {
      setError("Please select whether this is an emergency (Yes or No).");
      return;
    }

    const result = await createCase({
      description,
      categories: selectedCategories,
      emergency,
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onClose();
    if (onSuccess) onSuccess();
  }

  return (
    <Modal
      title="Make a Support Request"
      subtitle="Submit a formal request to the Student Support Committee."
      icon={<FilePlus2 size={19} />}
      onClose={onClose}
      maxWidth={560}
    >
      {atCaseLimit ? (
        <div className="limit-blocked-box">
          <div className="alert-box alert-warning">
            <AlertTriangle size={18} />
            <div>
              <strong>Maximum Active Cases Reached (2 / 2)</strong>
              <p>
                You already have 2 active support requests. Please resolve or close an
                existing case before submitting a new request.
              </p>
            </div>
          </div>
          <div className="modal-actions-row">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Close
            </button>
            <Link
              to="/student/cases"
              className="btn btn-primary"
              onClick={onClose}
            >
              Go to My Cases
            </Link>
          </div>
        </div>
      ) : (
        <form className="case-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert-box alert-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="field-group">
            <label htmlFor="case-issue-description">
              Short issue description <span className="required-star">*</span>
            </label>
            <textarea
              id="case-issue-description"
              rows={4}
              maxLength={600}
              placeholder="Briefly describe what you need support with..."
              value={description}
              onChange={(e) => {
                setError(null);
                setDescription(e.target.value);
              }}
            />
            <div className="field-hint-row">
              <span>Confidential — visible only to you and the assigned committee.</span>
              <span>{description.length}/600</span>
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">
              Select relevant categories <span className="required-star">*</span>
            </span>
            <div className="tag-selector-grid">
              {CASE_CATEGORIES.map((category) => {
                const selected = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selected}
                    className={`tag-pill ${selected ? "tag-pill-selected" : ""}`}
                    onClick={() => toggleCategory(category)}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="guidance-inline-link"
              onClick={onOpenGuidance}
            >
              <MessageCircleHeart size={14} />
              <span>Don&apos;t know which tags to select? The Guidance Desk can help.</span>
            </button>
          </div>

          <fieldset className="field-group emergency-fieldset">
            <legend className="field-label">
              Is this an emergency? <span className="required-star">*</span>
            </legend>
            <div className="emergency-choice-grid">
              <button
                type="button"
                aria-pressed={emergency === true}
                className={`choice-tile ${
                  emergency === true ? "choice-tile-emergency" : ""
                }`}
                onClick={() => {
                  setError(null);
                  setEmergency(true);
                }}
              >
                <ShieldAlert size={16} />
                <div>
                  <strong>Yes — Emergency</strong>
                  <small>Prioritized at the top of the committee queue.</small>
                </div>
              </button>
              <button
                type="button"
                aria-pressed={emergency === false}
                className={`choice-tile ${
                  emergency === false ? "choice-tile-selected" : ""
                }`}
                onClick={() => {
                  setError(null);
                  setEmergency(false);
                }}
              >
                <div>
                  <strong>No — Standard</strong>
                  <small>Reviewed in order received.</small>
                </div>
              </button>
            </div>
          </fieldset>

          <div className="info-callout info-callout-compact">
            <p>
              <strong>Supporting documents:</strong> File uploads are enabled after a
              committee member accepts and opens your case.
            </p>
          </div>

          <div className="modal-actions-row">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Support Request
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
