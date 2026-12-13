import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, AlertTriangle } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import Modal from "../../../shared/components/Modal";
import {
  CASE_CATEGORIES,
  CASE_DESCRIPTION_MAX_LENGTH,
} from "../../../types/support";
import type { CaseCategory } from "../../../types/support";

type RequestFormModalProps = {
  onClose: () => void;
  onOpenGuidance: () => void;
  onSuccess?: () => void;
  description?: string;
  selectedTags?: string[];
  emergency?: boolean | null;
  onDescriptionChange?: (value: string) => void;
  onToggleTag?: (tag: string) => void;
  onEmergencyChange?: (value: boolean | null) => void;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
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
    <Modal title="Make a request" onClose={onClose}>
      <p className="modal-intro">
        Share a little about what is going on. Supporting documents can be
        attached after a committee member opens your case.
      </p>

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
            <button
              type="button"
              className="button button-outline button-small"
              onClick={onClose}
            >
              Close
            </button>
            <Link
              to="/student/cases"
              className="button button-primary button-small"
              onClick={onClose}
            >
              Go to My Cases
            </Link>
          </div>
        </div>
      ) : (
        <form className="stack-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert-box alert-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <label htmlFor="case-description">
            Short description <span className="required-star">*</span>
          </label>
          <textarea
            id="case-description"
            rows={4}
            maxLength={CASE_DESCRIPTION_MAX_LENGTH}
            placeholder="What would you like support with?"
            value={description}
            onChange={(e) => {
              setError(null);
              setDescription(e.target.value);
            }}
            required
          />
          <div className="field-hint-row">
            <span>
              Confidential — visible only to you and the assigned committee.
              Maximum {CASE_DESCRIPTION_MAX_LENGTH} characters.
            </span>
            <span aria-live="polite">
              {CASE_DESCRIPTION_MAX_LENGTH - description.length} characters left
            </span>
          </div>

          <div className="field-label">
            Choose any relevant tags <span className="required-star">*</span>
          </div>
          <div className="tag-list">
            {CASE_CATEGORIES.map((tag) => {
              const selected = selectedCategories.includes(tag);
              return (
                <button
                  type="button"
                  className={`tag ${selected ? "tag-selected" : ""}`}
                  key={tag}
                  aria-pressed={selected}
                  onClick={() => toggleCategory(tag)}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <button className="guidance-link" type="button" onClick={onOpenGuidance}>
            Don&apos;t know which tags to select? The Guidance Desk can help
            <span aria-hidden="true"> ↗</span>
          </button>

          <fieldset className="emergency-field">
            <legend>
              Is this an emergency? <span className="required-star">*</span>
            </legend>
            <div className="emergency-options">
              {[false, true].map((value) => (
                <button
                  className={`choice-button ${
                    emergency === value
                      ? value
                        ? "choice-selected-urgent"
                        : "choice-selected"
                      : ""
                  }`}
                  key={String(value)}
                  type="button"
                  aria-pressed={emergency === value}
                  onClick={() => {
                    setError(null);
                    setEmergency(value);
                  }}
                >
                  {value ? "Yes, it is" : "No"}
                </button>
              ))}
            </div>
          </fieldset>

          <p className="form-note">
            Emergency requests are prioritized at the top of the committee queue.
          </p>

          <button
            className="button button-primary button-wide"
            disabled={!description.trim() || emergency === null}
            type="submit"
          >
            Submit request
          </button>
        </form>
      )}
    </Modal>
  );
}
