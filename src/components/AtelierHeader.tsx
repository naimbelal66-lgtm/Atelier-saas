 "use client";

import React from "react";

interface AtelierHeaderProps {
  t: Record<string, any>;
  activeWorkshopName: string;
  activeWorkshopSub: string;
  userEmail?: string | null;
  dbNote?: string;
  handleLogout: () => void;
  [key: string]: any;
}

export default function AtelierHeader(props: AtelierHeaderProps) {
  const {
  t,
  activeWorkshopName,
  activeWorkshopSub,
  userEmail,
  dbNote,
  handleLogout,
  setShowSettingsModal,
  setLang,
  lang,
  handleOpenCreateModal,
} = props;

  return (
    <>
     <header className="atelier-header no-print">
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>
            {activeWorkshopName}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            {activeWorkshopSub}
            {userEmail ? ` • ${userEmail}` : ""}
          </p>
          {dbNote && (
            <p
              style={{
                margin: "6px 0 0",
                fontSize: "12px",
                color: dbNote.includes("تنبيه") ? "#dc2626" : "#059669",
                fontWeight: 600,
              }}
            >
              {dbNote}
            </p>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="btn-secondary"
          >
            {t.settingsBtn}
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "fr" : "ar")}
            className="btn-secondary"
          >
            🌐 {t.switchLang}
          </button>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="btn-primary"
          >
            {t.newDoc}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary"
            style={{ color: "#dc2626" }}
          >
            {t.logoutBtn}
          </button>
        </div>
      </header>
    </>
  );
}
 