"use client";

import React from "react";

interface PaymentModalProps {
  paymentDoc: any;
  setPaymentDoc: (val: any) => void;
  paymentAmount: number;
  setPaymentAmount: (val: number) => void;
  handleConfirmPayment: (e: React.FormEvent) => void;
  formatMoney: (amount: number) => string;
  t: Record<string, any>;
}

export default function PaymentModal({
  paymentDoc,
  setPaymentDoc,
  paymentAmount,
  setPaymentAmount,
  handleConfirmPayment,
  formatMoney,
  t,
}: PaymentModalProps) {
  return (
    <>
     {/* نافذة إضافة دفعة / تسبيق */}
   {paymentDoc && (
        <div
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
          }}
        >
          <div
            className="atelier-card"
            style={{ width: "100%", maxWidth: "400px" }}
          >
            <h2 style={{ margin: "0 0 8px", fontSize: "18px" }}>
              {t.paymentModalTitle}
            </h2>
            <p
              style={{ margin: "0 0 14px", fontSize: "13px", color: "#64748b" }}
            >
              {paymentDoc.docNumber} — {paymentDoc.clientName}
            </p>

            <form
              onSubmit={handleConfirmPayment}
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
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
                <span>{t.paymentRemainingLabel}:</span>
                <span style={{ color: "#d97706" }}>
                  {formatMoney(
                    Math.max(0, paymentDoc.total - paymentDoc.advancePaid)
                  )}
                </span>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    marginBottom: "4px",
                  }}
                >
                  {t.paymentInputLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(0, paymentDoc.total - paymentDoc.advancePaid)}
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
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
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "6px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setPaymentDoc(null)}
                  className="btn-secondary"
                >
                  {t.cancelBtn}
                </button>
                <button type="submit" className="btn-primary">
                  {t.paymentSaveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </>
  );
}
