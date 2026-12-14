"use client";

import React from "react";

interface AtelierDocumentsTableProps {
  t: Record<string, any>;
  filteredDocs: any[];
  formatMoney: (amount: number) => string;
  [key: string]: any;
}

export default function AtelierDocumentsTable(props: AtelierDocumentsTableProps) {
  const {
  t,
  filteredDocs,
  formatMoney,
  setPreviewDoc,
  handleOpenPaymentModal,
  handleConvertToInvoice,
  handleShareWhatsApp,
  handleOpenEditModal,
  handleDeleteDoc,
  ...rest
} = props;
  const tableState: Record<string, any> = { t, filteredDocs, formatMoney, ...rest };

  return (
    <>
      <section className="atelier-table-wrap">
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid #e2e8f0",
              fontWeight: 700,
              fontSize: "16px",
            }}
          >
            {t.recentDocs} ({filteredDocs.length})
          </div>

          <style>{`
            .atelier-mobile-cards { display: flex; flex-direction: column; gap: 12px; }
            .atelier-desktop-table { display: none; }
            @media (min-width: 768px) {
              .atelier-mobile-cards { display: none; }
              .atelier-desktop-table { display: block; overflow-x: auto; }
            }
          `}</style>

          {/* 1. عرض الهاتف: بطاقات منظمة */}
          <div className="atelier-mobile-cards">
            {filteredDocs.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "28px",
                  color: "#64748b",
                  background: "#f8fafc",
                  borderRadius: "10px",
                }}
              >
                {t.noResults}
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const remaining = Math.max(0, doc.total - doc.advancePaid);
                return (
                  <div
                    key={doc.id}
                    style={{
                      border:"1.5px solid #334155",
                      borderRadius: "12px",
                      padding: "14px",
                      background: "#ffffff",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {/* رأس البطاقة: رقم الوثيقة والنوع والحالة */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        borderBottom: "1.5px solid #334155",
                        paddingBottom: "8px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontWeight: 700,
                            fontSize: "14px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {doc.docNumber}
                        </span>
                        <span
                          className="badge"
                          style={{
                            background:
                              doc.docType === "facture" ? "#dbeafe" : "#fef3c7",
                            color:
                              doc.docType === "facture" ? "#1e40af" : "#92400e",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {doc.docType === "facture"
                            ? t.typeFacture
                            : t.typeDevis}
                        </span>
                      </div>

                      <span
                        className="badge"
                        style={{
                          background:
                            doc.status === "paid" ? "#d1fae5" : "#f1f5f9",
                          color:
                            doc.status === "paid" ? "#065f46" : "#334155",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.status === "paid"
                          ? t.statusPaid
                          : doc.status === "partial"
                          ? t.statusPartial
                          : doc.status === "accepted"
                          ? t.statusAccepted
                          : t.statusPending}
                      </span>
                    </div>

                    {/* معلومات الزبون والهاتف */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                        {doc.clientName}
                      </span>
                      <span
                        dir="ltr"
                        style={{
                          fontSize: "13px",
                          color: "#64748b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.clientPhone}
                      </span>
                    </div>

                    {/* شبكة المبالغ المالية */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: "6px",
                        background: "#f8fafc",
                        padding: "10px 8px",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    >
                      <div>
                        <div style={{ color: "#64748b", marginBottom: "2px" }}>
                          {t.colTotal}
                        </div>
                        <div style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                          {formatMoney(doc.total)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", marginBottom: "2px" }}>
                          {t.colAdvance}
                        </div>
                        <div
                          style={{
                            color: "#059669",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatMoney(doc.advancePaid)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", marginBottom: "2px" }}>
                          {t.colRemaining}
                        </div>
                        <div
                          style={{
                            color: "#d97706",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatMoney(remaining)}
                        </div>
                      </div>
                    </div>

                    {/* أزرار الإجراءات */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        paddingTop: "4px",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="btn-secondary"
                        style={{ padding: "6px 10px", fontSize: "12px" }}
                      >
                        {t.printBtn}
                      </button>

                      {remaining > 0 && (
                        <button
                          type="button"
                          onClick={() => handleOpenPaymentModal(doc)}
                          className="btn-secondary"
                          style={{ padding: "6px 10px", fontSize: "12px" }}
                        >
                          {t.addPayment}
                        </button>
                      )}

                      {doc.docType === "devis" && (
                        <button
                          type="button"
                          onClick={() => handleConvertToInvoice(doc.id)}
                          className="btn-dark"
                          style={{ padding: "6px 10px", fontSize: "12px" }}
                        >
                          {t.convertToInvoice}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleShareWhatsApp(doc)}
                        className="btn-secondary"
                        style={{
                          padding: "6px 10px",
                          fontSize: "12px",
                          color: "#15803d",
                        }}
                      >
                        {t.whatsappBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(doc)}
                        className="btn-secondary"
                        style={{ padding: "6px 10px", fontSize: "12px" }}
                      >
                        {t.editBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(doc)}
                        className="btn-secondary"
                        style={{
                          padding: "6px 10px",
                          fontSize: "12px",
                          color: "#dc2626",
                        }}
                      >
                        {t.deleteBtn}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* 2. عرض الحاسوب: الجدول الكامل */}
          <div className="atelier-desktop-table">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th>{t.colNum}</th>
                  <th>{t.colType}</th>
                  <th>{t.colClient}</th>
                  <th>{t.colTotal}</th>
                  <th>{t.colAdvance}</th>
                  <th>{t.colRemaining}</th>
                  <th>{t.colStatus}</th>
                  <th>{t.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        textAlign: "center",
                        padding: "28px",
                        color: "#64748b",
                      }}
                    >
                      {t.noResults}
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => {
                    const remaining = Math.max(0, doc.total - doc.advancePaid);
                    return (
                      <tr key={doc.id}>
                        <td style={{ fontFamily: "monospace", fontWeight: 700, whiteSpace: "nowrap" }}>
                          {doc.docNumber}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background:
                                doc.docType === "facture" ? "#dbeafe" : "#fef3c7",
                              color:
                                doc.docType === "facture" ? "#1e40af" : "#92400e",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {doc.docType === "facture"
                              ? t.typeFacture
                              : t.typeDevis}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{doc.clientName}</div>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>
                            {doc.clientPhone}
                          </div>
                        </td>
                        <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                          {formatMoney(doc.total)}
                        </td>
                        <td style={{ color: "#059669", fontWeight: 600, whiteSpace: "nowrap" }}>
                          {formatMoney(doc.advancePaid)}
                        </td>
                        <td style={{ color: "#d97706", fontWeight: 600, whiteSpace: "nowrap" }}>
                          {formatMoney(remaining)}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background:
                                doc.status === "paid" ? "#d1fae5" : "#f1f5f9",
                              color:
                                doc.status === "paid" ? "#065f46" : "#334155",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {doc.status === "paid"
                              ? t.statusPaid
                              : doc.status === "partial"
                              ? t.statusPartial
                              : doc.status === "accepted"
                              ? t.statusAccepted
                              : t.statusPending}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "4px",
                              alignItems: "center",
                              maxWidth: "240px",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="btn-secondary"
                              style={{ padding: "5px 8px", fontSize: "11px" }}
                            >
                              {t.printBtn}
                            </button>

                            {remaining > 0 && (
                              <button
                                type="button"
                                onClick={() => handleOpenPaymentModal(doc)}
                                className="btn-secondary"
                                style={{ padding: "5px 8px", fontSize: "11px" }}
                              >
                                {t.addPayment}
                              </button>
                            )}

                            {doc.docType === "devis" && (
                              <button
                                type="button"
                                onClick={() => handleConvertToInvoice(doc.id)}
                                className="btn-dark"
                                style={{ padding: "5px 8px", fontSize: "11px" }}
                              >
                                {t.convertToInvoice}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleShareWhatsApp(doc)}
                              className="btn-secondary"
                              style={{
                                padding: "5px 8px",
                                fontSize: "11px",
                                color: "#15803d",
                              }}
                            >
                              {t.whatsappBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(doc)}
                              className="btn-secondary"
                              style={{ padding: "5px 8px", fontSize: "11px" }}
                            >
                              {t.editBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteDoc(doc)}
                              className="btn-secondary"
                              style={{
                                padding: "5px 8px",
                                fontSize: "11px",
                                color: "#dc2626",
                              }}
                            >
                              {t.deleteBtn}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          </section>
    </>
  );
}