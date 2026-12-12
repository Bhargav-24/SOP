import { Archive, Download, FileText, FolderOpen, Info } from "lucide-react";
import {
  buildArchiveManifest,
  downloadReadableReportSimulation,
} from "../../services/archiveService";
import type { SupportCase } from "../../types/support";
import { formatDate } from "../../utils/formatters";
import Modal from "./Modal";

type ArchiveModalProps = {
  supportCase: SupportCase;
  onClose: () => void;
};

export default function ArchiveModal({ supportCase, onClose }: ArchiveModalProps) {
  const manifest = buildArchiveManifest(supportCase);

  return (
    <Modal
      title="Case Archive Package"
      subtitle={`Frontend simulation for ${manifest.archiveFilename}`}
      icon={<Archive size={18} />}
      onClose={onClose}
      maxWidth={580}
    >
      <div className="archive-modal-content">
        <div className="info-callout">
          <Info size={16} />
          <div>
            <strong>Backend ZIP Generation Pending</strong>
            <p>
              In production, the backend packages the PDF case report and original
              attachments from Supabase Storage into{" "}
              <code>{manifest.archiveFilename}</code>. Resolved cases are retained for
              1 year until{" "}
              <strong>
                {manifest.retentionUntil ? formatDate(manifest.retentionUntil) : "—"}
              </strong>{" "}
              and deleted automatically afterwards.
            </p>
          </div>
        </div>

        <div className="archive-tree">
          <div className="archive-tree-root">
            <Archive size={16} />
            <strong>{manifest.archiveFilename}</strong>
          </div>
          <ul className="archive-tree-list">
            <li>
              <FileText size={15} />
              <span>{manifest.pdfFilename}</span>
              <small>
                Includes case metadata, timestamps, {manifest.transcriptCount} chat
                message(s), and resolution details
              </small>
            </li>
            <li>
              <FolderOpen size={15} />
              <span>{manifest.attachmentsFolder}</span>
              <small>
                {manifest.attachmentNames.length === 0
                  ? "No uploaded attachments"
                  : manifest.attachmentNames.join(", ")}
              </small>
            </li>
          </ul>
        </div>

        <div className="modal-actions-row">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => downloadReadableReportSimulation(supportCase)}
          >
            <Download size={16} />
            Download Report Preview (.html)
          </button>
        </div>
      </div>
    </Modal>
  );
}
