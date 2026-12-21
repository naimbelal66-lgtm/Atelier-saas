"use client";

import React from "react";

interface AtelierFiltersBarProps {
  t: Record<string, any>;
  onExportCsv?: () => void;
  [key: string]: any;
}

export default function AtelierFiltersBar(props: AtelierFiltersBarProps) {
 const {
  t,
  filterTabs,
  filterTab,
  setFilterTab,
  searchQuery,
  setSearchQuery,
  onExportCsv,
  ...rest
} = props;
  const filterState: Record<string, any> = { t, ...rest };

  return (
    <>
      <section
          className="atelier-card"
          style={{
            padding: "14px 18px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {filterTabs.map((tab: any) => {
              const active = filterTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterTab(tab.key)}
                  className={active ? "btn-primary" : "btn-secondary"}
                  style={{ padding: "7px 14px", fontSize: "13px" }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            style={{
              minWidth: "240px",
              flex: "1 1 260px",
              maxWidth: "360px",
              padding: "8px 12px",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              fontSize: "13px",
            }}
          />
          {/* ... هنا يوجد كود أزرار الفلاتر وحقل البحث searchQuery ... */}
          <button
  type="button"
  onClick={() => {
    if (typeof onExportCsv === "function") {
      onExportCsv();
      return;
    }
    const rows = Array.isArray(rest.filteredDocs) ? rest.filteredDocs : [];
    const headers = ["Num", "Type", "Client", "Total", "Paid", "Remaining", "Status"];
    const csvLines = [
      headers.join(";"),
      ...rows.map((doc: any) =>
        [
          doc?.doc_number ?? doc?.number ?? "",
          doc?.doc_type ?? doc?.type ?? "",
          doc?.client_name ?? doc?.client ?? "",
          doc?.total ?? 0,
          doc?.paid_amount ?? doc?.paid ?? 0,
          doc?.remaining_amount ?? doc?.remaining ?? 0,
          doc?.status ?? "",
        ]
          .map((val) => `"${String(val).replace(/"/g, '""')}"`)
          .join(";")
      ),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `atelier-documents-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }}
  style={{
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    background: "#ffffff",
    cursor: "pointer",
    fontWeight: 600,
  }}
>
  Export CSV
</button>
        </section>
    </>
  );
}