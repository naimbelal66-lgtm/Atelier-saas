"use client";

import React from "react";
import type { ClientRecord, DocumentItem, LineItem } from "../app/types/atelier";

interface DocumentFormModalProps {
  showModal: boolean;
  editingDocId: string | null;
  t: Record<string, any>;
  clients: ClientRecord[];
  selectedClientId: string;
  setSelectedClientId: (val: string) => void;
  handleSelectExistingClient: (clientId: string) => void;
  newDocType: "devis" | "facture";
  setNewDocType: (val: "devis" | "facture") => void;
  validUntil: string;
  setValidUntil: (val: string) => void;
  clientName: string;
  setClientName: (val: string) => void;
  clientPhone: string;
  setClientPhone: (val: string) => void;
  addLineItem: () => void;
  lineItems: LineItem[];
  updateLineItem: (id: string, field: any, value: any) => void;
  removeLineItem: (id: string) => void;
 manualTotal: number;
setManualTotal: (val: number) => void;
formatMoney: (amount: number) => string;
itemsSum: number;
advanceInput: number;
setAdvanceInput: (val: number) => void;
  notesInput: string;
  setNotesInput: (val: string) => void;
  computedRemaining: number;
  resetDocModal: () => void;
  handleSaveDoc: (e: React.FormEvent) => void;
}

export default function DocumentFormModal({
  showModal,
  editingDocId,
  t,
  clients,
  selectedClientId,
  setSelectedClientId,
  handleSelectExistingClient,
  newDocType,
  setNewDocType,
  validUntil,
  setValidUntil,
  clientName,
  setClientName,
  clientPhone,
  setClientPhone,
  addLineItem,
  lineItems,
  updateLineItem,
  removeLineItem,
  manualTotal,
  setManualTotal,
  formatMoney,
  itemsSum,
  advanceInput,
  setAdvanceInput,
  notesInput,
  setNotesInput,
  computedRemaining,
  resetDocModal,
  handleSaveDoc,
}: DocumentFormModalProps) {
  if (!showModal) return null;

 return <div
        
          className="no-print"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 50,
            overflowY: "auto",
          }}
        >
          <div
            className="atelier-card"
            style={{
              width: "100%",
              maxWidth: "560px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ margin: "0 0 16px", fontSize: "18px" }}>
              {editingDocId ? t.editModalTitle : t.modalTitle}
            </h2>

            <form
              onSubmit={handleSaveDoc}
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              {clients.length > 0 && (
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.savedClientLabel}
                  </label>
                  <select
                    value={selectedClientId}
                    onChange={(e) => handleSelectExistingClient(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <option value="">{t.newClientOption}</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "10px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.docTypeLabel}
                  </label>
                  <select
                    value={newDocType}
                    onChange={(e) =>
                      setNewDocType(e.target.value as "devis" | "facture")
                    }
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <option value="devis">{t.typeDevis}</option>
                    <option value="facture">{t.typeFacture}</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.validUntilLabel}
                  </label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "10px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.clientNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => {
                      setSelectedClientId("");
                      setClientName(e.target.value);
                    }}
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.clientPhoneLabel}
                  </label>
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  background: "#f8fafc",
                  padding: "12px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "6px",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: 700 }}>
                    {t.itemsTitle}
                  </span>
                  <button
                    type="button"
                    onClick={addLineItem}
                    className="btn-secondary"
                    style={{ padding: "5px 10px", fontSize: "12px" }}
                  >
                    {t.addItemBtn}
                  </button>
                </div>
                <p
                  style={{
                    margin: "0 0 10px",
                    fontSize: "11px",
                    color: "#64748b",
                  }}
                >
                  {t.itemsHelp}
                </p>

                {lineItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 70px 100px auto",
                      gap: "6px",
                      marginBottom: "8px",
                      alignItems: "center",
                    }}
                  >
                    <input
                      type="text"
                      placeholder={t.itemDescPlaceholder}
                      value={item.description}
                      onChange={(e) =>
                        updateLineItem(item.id, "description", e.target.value)
                      }
                      style={{
                        padding: "7px 9px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "12px",
                      }}
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder={t.itemQtyLabel}
                      value={item.qty}
                      onChange={(e) =>
                        updateLineItem(item.id, "qty", Number(e.target.value))
                      }
                      style={{
                        padding: "7px 8px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "12px",
                      }}
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder={t.itemPriceLabel}
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateLineItem(
                          item.id,
                          "unitPrice",
                          Number(e.target.value)
                        )
                      }
                      style={{
                        padding: "7px 8px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "12px",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeLineItem(item.id)}
                      className="btn-secondary"
                      style={{ padding: "6px 8px", fontSize: "12px" }}
                    >
                      ✕
                    </button>
                  </div>
                ))}

                {lineItems.length === 0 ? (
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        marginBottom: "4px",
                      }}
                    >
                      {t.totalLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={manualTotal}
                     onChange={(e) => setManualTotal(Number(e.target.value))}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#0f172a",
                      marginTop: "6px",
                    }}
                  >
                    {t.totalLabel}: {formatMoney(itemsSum)}
                  </div>
                )}
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    marginBottom: "4px",
                  }}
                >
                  {t.advanceLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={advanceInput}
                 onChange={(e) => setAdvanceInput(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    marginBottom: "4px",
                  }}
                >
                  {t.notesLabel}
                </label>
                <input
                  type="text"
                  placeholder={t.notesPlaceholder}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>

              <div
                style={{
                  background: "#f8fafc",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                <span>{t.remainingPreview}:</span>
                <span style={{ color: "#d97706" }}>
                  {formatMoney(computedRemaining)}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "8px",
                }}
              >
                <button
                  type="button"
                  onClick={resetDocModal}
                  className="btn-secondary"
                >
                  {t.cancelBtn}
                </button>
                <button type="submit" className="btn-primary">
                  {editingDocId ? t.updateBtn : t.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      
}
