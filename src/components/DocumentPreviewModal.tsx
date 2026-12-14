"use client";

import React from "react";
import type { DocumentItem, WorkshopInfo } from "../app/types/atelier";

type DocumentPreviewModalProps = {
  previewDoc: DocumentItem | null;
  setPreviewDoc: (doc: DocumentItem | null) => void;
  t: Record<string, any>;
  activeWorkshopName: string;
  activeWorkshopSub: string;
  workshop: WorkshopInfo | null;
  isRtl: boolean;
  formatMoney: (amount: number) => string;
};

export default function DocumentPreviewModal({
  previewDoc,
  setPreviewDoc,
  t,
  activeWorkshopName,
  activeWorkshopSub,
  workshop,
  isRtl,
  formatMoney,
}: DocumentPreviewModalProps) {
  if (!previewDoc) return null;

  return (
    
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 60,
            overflowY: "auto",
          }}
        >
          <div
            className="atelier-card print-sheet"
            style={{
              width: "100%",
              maxWidth: "680px",
              maxHeight: "92vh",
              overflowY: "auto",
            }}
          >
            <div
              className="no-print"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
                paddingBottom: "12px",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <strong style={{ fontSize: "15px" }}>{t.previewTitle}</strong>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-primary"
                >
                  {t.printNowBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="btn-secondary"
                >
                  {t.closePreviewBtn}
                </button>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "20px",
                paddingBottom: "14px",
                borderBottom: "2px solid #0f172a",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "20px" }}>
                  {activeWorkshopName}
                </h2>
                <div
                  style={{
                    fontSize: "13px",
                    color: "#475569",
                    marginTop: "2px",
                  }}
                >
                  {activeWorkshopSub}
                </div>
                {(workshop?.address || workshop?.phone) && (
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#64748b",
                      marginTop: "4px",
                    }}
                  >
                    {[workshop?.address, workshop?.phone]
                      .filter(Boolean)
                      .join(" • ")}
                  </div>
                )}
                {(workshop?.rc || workshop?.nif || workshop?.ai) && (
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#64748b",
                      marginTop: "4px",
                      fontFamily: "monospace",
                    }}
                  >
                    {[
                      workshop?.rc ? `RC: ${workshop?.rc}` : "",
                      workshop?.nif ? `NIF: ${workshop?.nif}` : "",
                      workshop?.ai ? `AI: ${workshop?.ai}` : "",
                    ]
                      .filter(Boolean)
                      .join(" | ")}
                  </div>
                )}
              </div>

              <div style={{ textAlign: isRtl ? "left" : "right" }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    fontSize: "16px",
                  }}
                >
                  {previewDoc.docNumber}
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    color: "#475569",
                    fontWeight: 600,
                  }}
                >
                  {previewDoc.docType === "facture"
                    ? t.typeFacture
                    : t.typeDevis}
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                padding: "12px 14px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "10px",
                marginBottom: "18px",
                fontSize: "13px",
              }}
            >
              <div>
                <strong>{t.colClient}:</strong> {previewDoc.clientName}
              </div>
              <div>
                <strong>{t.clientPhoneLabel}:</strong> {previewDoc.clientPhone}
              </div>
              <div>
                <strong>{t.issueDateLabel}:</strong> {previewDoc.date}
              </div>
              {previewDoc.validUntil && (
                <div>
                  <strong>{t.expiryDateLabel}:</strong> {previewDoc.validUntil}
                </div>
              )}
            </div>

            <table className="atelier-table" style={{ marginBottom: "18px" }}>
              <thead>
                <tr>
                  <th>{t.itemColDesc}</th>
                  <th>{t.itemColQty}</th>
                  <th>{t.itemColUnit}</th>
                  <th>{t.itemColSub}</th>
                </tr>
              </thead>
              <tbody>
                {(previewDoc.items && previewDoc.items.length > 0
                  ? previewDoc.items
                  : [
                      {
                        id: "1",
                        description: t.defaultWorkItem,
                        qty: 1,
                        unitPrice: previewDoc.total,
                      },
                    ]
                ).map((item) => (
                  <tr key={item.id}>
                    <td>{item.description}</td>
                    <td>{item.qty}</td>
                    <td>{formatMoney(item.unitPrice)}</td>
                    <td style={{ fontWeight: 700 }}>
                      {formatMoney(item.qty * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {previewDoc.notesText && (
              <div
                style={{
                  background: "#f8fafc",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                  color: "#334155",
                  marginBottom: "16px",
                }}
              >
                <strong>{t.notesLabel}:</strong> {previewDoc.notesText}
              </div>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                maxWidth: "320px",
                marginInlineStart: "auto",
                fontSize: "14px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{t.colTotal}:</span>
                <strong>{formatMoney(previewDoc.total)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#059669",
                }}
              >
                <span>{t.colAdvance}:</span>
                <strong>{formatMoney(previewDoc.advancePaid)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#d97706",
                  paddingTop: "8px",
                  borderTop: "1px solid #e2e8f0",
                  fontSize: "15px",
                }}
              >
                <span>{t.colRemaining}:</span>
                <strong>
                  {formatMoney(
                    Math.max(0, previewDoc.total - previewDoc.advancePaid)
                  )}
                </strong>
              </div>
            </div>
          </div>
        </div>
        );
}
