"use client";

import React from "react";

interface AtelierFiltersBarProps {
  t: Record<string, any>;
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
        </section>
    </>
  );
}