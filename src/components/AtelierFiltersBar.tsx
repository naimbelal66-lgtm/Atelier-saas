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
  const splitClientAndPhone = (rawClient: string) => {
  const cleaned = String(rawClient || "").trim();
  const match = cleaned.match(/(\+?\d[\d\s-]{6,})$/);
  if (!match) return { client: cleaned, phone: "" };
  const phone = match[1].trim();
  const client = cleaned.slice(0, match.index).replace(/[-–/|•\s]+$/g, "").trim();
  return { client, phone };
};

  const candidateRows =
    rest.filteredDocs ??
    rest.filteredDocuments ??
    rest.documents ??
    rest.docs ??
    [];

  let rows: any[][] = [];

  if (Array.isArray(candidateRows) && candidateRows.length > 0) {
    rows = candidateRows.map((doc: any) => [
      doc?.doc_number ?? doc?.number ?? doc?.docNumber ?? doc?.ref ?? "",
      doc?.doc_type ?? doc?.type ?? doc?.docType ?? "",
      doc?.client_name ?? doc?.client ?? doc?.clientName ?? "",
      doc?.total ?? doc?.total_amount ?? doc?.amount ?? 0,
      doc?.paid_amount ?? doc?.paid ?? doc?.deposit ?? 0,
      doc?.remaining_amount ?? doc?.remaining ?? doc?.rest ?? 0,
      doc?.status ?? "",
    ]);
  } else {
    // احتياط: قراءة الصفوف الظاهرة مباشرة من جدول الصفحة
    const trList = Array.from(document.querySelectorAll("table tbody tr"));
    rows = trList.map((tr) => {
      const cells = Array.from(tr.querySelectorAll("td")).map((td) =>
        (td.textContent || "").trim()
      );
    
       const { client, phone } = splitClientAndPhone(cells[2] ?? "");
return [
  cells[0] ?? "",
  cells[1] ?? "",
  client,
  phone,
  cells[3] ?? "",
  cells[4] ?? "",
  cells[5] ?? "",
  cells[6] ?? "",
];
    });
  }

  const headers = ["Num", "Type", "Client", "Phone", "Total", "Paid", "Remaining", "Status"];
  const csvLines = [
    headers.join(";"),
    ...rows.map((r) =>
      r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(";")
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