import type { FormEvent } from "react";
import Modal from "../../../shared/components/Modal";

const categories = [
  "Finance",
  "Mental Health / Counselling",
  "Academic Support",
  "Bullying",
  "Harassment",
  "Accommodation",
  "Other",
];

type RequestFormModalProps = {
  description: string;
  selectedTags: string[];
  emergency: boolean | null;
  onDescriptionChange: (value: string) => void;
  onToggleTag: (tag: string) => void;
  onEmergencyChange: (value: boolean) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onOpenGuidance: () => void;
};

export default function RequestFormModal({
  description,
  selectedTags,
  emergency,
  onDescriptionChange,
  onToggleTag,
  onEmergencyChange,
  onClose,
  onSubmit,
  onOpenGuidance,
}: RequestFormModalProps) {
  return (
    <Modal title="Make a request" onClose={onClose}>
      <p className="modal-intro">
        Share a little about what is going on. Supporting documents can be
        attached after a committee member opens your case.
      </p>
      <form className="stack-form" onSubmit={onSubmit}>
        <label htmlFor="case-description">Short description</label>
        <textarea
          id="case-description"
          rows={4}
          maxLength={500}
          placeholder="What would you like support with?"
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          required
        />
        <div className="field-label">Choose any relevant tags</div>
        <div className="tag-list">
          {categories.map((tag) => (
            <button
              type="button"
              className={`tag ${selectedTags.includes(tag) ? "tag-selected" : ""}`}
              key={tag}
              aria-pressed={selectedTags.includes(tag)}
              onClick={() => onToggleTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <button className="guidance-link" type="button" onClick={onOpenGuidance}>
          Don't know which tags to select? The Guidance Desk can help
          <span aria-hidden="true"> ↗</span>
        </button>
        {/* The emergency response must be explicit; leaving it unanswered blocks submission. */}
        <fieldset className="emergency-field">
          <legend>Is this an emergency?</legend>
          <div className="emergency-options">
            {[false, true].map((value) => (
              <button
                className={`choice-button ${emergency === value ? "choice-selected" : ""}`}
                key={String(value)}
                type="button"
                aria-pressed={emergency === value}
                onClick={() => onEmergencyChange(value)}
              >
                {value ? "Yes, it is" : "No"}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="form-note">
          Preview only — this request is not submitted or shared with anyone.
        </p>
        <button
          className="button button-primary button-wide"
          disabled={!description.trim() || emergency === null}
          type="submit"
        >
          Submit request
        </button>
      </form>
    </Modal>
  );
}
