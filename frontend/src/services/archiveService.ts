import type { SupportCase } from "../types/support";
import JSZip from "jszip";
import { caseFileService } from "./caseFileService";
import { formatDateTime } from "../utils/formatters";
import { getRetentionExpiryDate } from "../utils/caseHelpers";

export type ArchiveManifest = {
  archiveFilename: string;
  reportFilename: string;
  attachmentsFolder: string;
  retentionUntil: string | null;
  caseSummary: {
    caseNumber: string;
    uniqueCaseId: string;
    description: string;
    categories: string[];
    emergency: boolean;
    studentName: string;
    studentRollNumber: string;
    assignedCommitteeName: string;
    createdAt: string;
    resolvedAt: string;
    resolvedBy: string;
  };
  transcriptCount: number;
  attachmentNames: string[];
};

export function buildArchiveManifest(supportCase: SupportCase): ArchiveManifest {
  const archiveFilename = `Case-${supportCase.caseNumber}_${supportCase.uniqueCaseId}.zip`;
  return {
    archiveFilename,
    reportFilename: `Case-${supportCase.caseNumber}_${supportCase.uniqueCaseId}_Report.html`,
    attachmentsFolder: "attachments/",
    retentionUntil: getRetentionExpiryDate(supportCase.resolvedAt),
    caseSummary: {
      caseNumber: supportCase.caseNumber,
      uniqueCaseId: supportCase.uniqueCaseId,
      description: supportCase.description,
      categories: supportCase.categories,
      emergency: supportCase.emergency,
      studentName: supportCase.studentName,
      studentRollNumber: supportCase.studentRollNumber,
      assignedCommitteeName: supportCase.assignedCommitteeName ?? "Unassigned",
      createdAt: formatDateTime(supportCase.createdAt),
      resolvedAt: supportCase.resolvedAt ? formatDateTime(supportCase.resolvedAt) : "—",
      resolvedBy: supportCase.resolvedByName ?? "—",
    },
    transcriptCount: supportCase.messages.length,
    attachmentNames: supportCase.attachments.map((a) => a.name),
  };
}

/** Generates the readable HTML case report included in the ZIP archive. */
function buildReadableReport(supportCase: SupportCase): string {
  const retentionDate = getRetentionExpiryDate(supportCase.resolvedAt);
  const messagesHtml =
    supportCase.messages.length === 0
      ? "<p><em>No case messages were exchanged.</em></p>"
      : supportCase.messages
          .map(
            (msg) =>
              `<div style="margin-bottom:10px;padding:10px;border:1px solid #e2e8f0;border-radius:8px;">
                <div style="font-size:12px;color:#475569;margin-bottom:4px;">
                  <strong>${escapeHtml(msg.senderName)}</strong> (${msg.senderRole}) · ${escapeHtml(formatDateTime(msg.timestamp))}
                </div>
                <div style="font-size:14px;color:#0f172a;">${escapeHtml(msg.text)}</div>
              </div>`,
          )
          .join("");

  const attachmentsHtml =
    supportCase.attachments.length === 0
      ? "<p><em>No supporting documents were uploaded.</em></p>"
      : `<ul>${supportCase.attachments
          .map(
            (att) =>
              `<li>attachments/${escapeHtml(att.name)} — uploaded by ${escapeHtml(att.uploaderName)} on ${escapeHtml(formatDateTime(att.uploadedAt))}</li>`,
          )
          .join("")}</ul>`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Case ${supportCase.caseNumber} (${supportCase.uniqueCaseId}) — Report Preview</title>
</head>
<body style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#0f172a;line-height:1.6;">
  <p style="font-size:12px;color:#6d28d9;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Student Support Coordination System — Case Archive</p>
  <h1 style="margin:6px 0 4px;">Case ${supportCase.caseNumber} — ${escapeHtml(supportCase.uniqueCaseId)}</h1>
  <p style="color:#475569;font-size:13px;">This report is included in <code>Case-${supportCase.caseNumber}_${escapeHtml(supportCase.uniqueCaseId)}.zip</code>.</p>
  <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
  <h2>Case Summary</h2>
  <p><strong>Description:</strong> ${escapeHtml(supportCase.description)}</p>
  <p><strong>Categories:</strong> ${escapeHtml(supportCase.categories.join(", ") || "None")}</p>
  <p><strong>Emergency:</strong> ${supportCase.emergency ? "Yes" : "No"}</p>
  <p><strong>Student:</strong> ${escapeHtml(supportCase.studentName)} (${escapeHtml(supportCase.studentRollNumber)})</p>
  <p><strong>Assigned Committee Member:</strong> ${escapeHtml(supportCase.assignedCommitteeName ?? "—")}</p>
  <p><strong>Submitted:</strong> ${escapeHtml(formatDateTime(supportCase.createdAt))}</p>
  <p><strong>Resolved:</strong> ${escapeHtml(supportCase.resolvedAt ? formatDateTime(supportCase.resolvedAt) : "—")} (by ${escapeHtml(supportCase.resolvedByName ?? "—")})</p>
  <p><strong>1-Year Retention Expires:</strong> ${escapeHtml(retentionDate ? formatDateTime(retentionDate) : "—")}</p>
  <h2>Attachments Folder (<code>attachments/</code>)</h2>
  ${attachmentsHtml}
  <h2>Full Case Chat Transcript</h2>
  ${messagesHtml}
</body>
</html>`;

  return html;
}

export async function downloadCaseArchive(
  supportCase: SupportCase,
): Promise<void> {
  const zip = new JSZip();
  const manifest = buildArchiveManifest(supportCase);
  zip.file(manifest.reportFilename, buildReadableReport(supportCase));

  const attachmentsFolder = zip.folder("attachments");
  if (!attachmentsFolder) {
    throw new Error("Could not create the attachments folder.");
  }

  const usedNames = new Map<string, number>();
  for (const attachment of supportCase.attachments) {
    if (!attachment.path) {
      throw new Error(`Attachment "${attachment.name}" has no storage path.`);
    }

    const count = usedNames.get(attachment.name) ?? 0;
    usedNames.set(attachment.name, count + 1);
    const zipName =
      count === 0
        ? attachment.name
        : `${attachment.name.replace(/(\.[^.]+)?$/, `_${count}$1`)}`;
    const blob = await caseFileService.getBlob(attachment.path);
    attachmentsFolder.file(zipName, blob);
  }

  const archiveBlob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
  });
  const url = URL.createObjectURL(archiveBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = manifest.archiveFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
