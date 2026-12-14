"use client";

import React from "react";

interface AtelierStatsGridProps {
  t: Record<string, any>;
  formatMoney: (amount: number) => string;
  [key: string]: any;
}

export default function AtelierStatsGrid(props: AtelierStatsGridProps) {
 const {
  t,
  formatMoney,
  totalAmount,
  totalAdvance,
  totalRemaining,
  totalQuotes,
  ...rest
} = props;
  const statsProps: Record<string, any> = { t, formatMoney, ...rest };

  return (
    <>
      <section className="atelier-stats-grid">
          <div className="atelier-card">
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              {t.totalQuotes}
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                marginTop: "8px",
                color: "#0f172a",
              }}
            >
              {formatMoney(totalAmount)}
            </div>
          </div>

          <div className="atelier-card">
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              {t.totalAdvances}
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                marginTop: "8px",
                color: "#059669",
              }}
            >
              {formatMoney(totalAdvance)}
            </div>
          </div>

          <div className="atelier-card">
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              {t.remainingBalance}
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                marginTop: "8px",
                color: "#d97706",
              }}
            >
              {formatMoney(totalRemaining)}
            </div>
          </div>
        </section>
    </>
  );
}