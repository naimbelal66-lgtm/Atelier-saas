"use client";

import React from "react";

interface SettingsModalProps {
  showSettingsModal: boolean;
  setShowSettingsModal: (val: boolean) => void;
  t: Record<string, any>;
  workshop: any;
  setWorkshop: React.Dispatch<React.SetStateAction<any>>;
  handleSaveWorkshop: (e: React.FormEvent) => void;
}

export default function SettingsModal({
  showSettingsModal,
  setShowSettingsModal,
  t,
  workshop,
  setWorkshop,
  handleSaveWorkshop,
}: SettingsModalProps) {
  return (
    <>
      {/* نافذة إعدادات وهوية الورشة */}
{showSettingsModal && (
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
            zIndex: 55,
            overflowY: "auto",
          }}
        >
          <div
            className="atelier-card"
            style={{
              width: "100%",
              maxWidth: "520px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ margin: "0 0 6px", fontSize: "18px" }}>
              {t.wsModalTitle}
            </h2>
            <p
              style={{ margin: "0 0 14px", fontSize: "13px", color: "#64748b" }}
            >
              {t.wsModalSub}
            </p>

            <form
              onSubmit={handleSaveWorkshop}
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    marginBottom: "4px",
                  }}
                >
                  {t.wsNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={workshop.name}
                  onChange={(e) =>
                    setWorkshop((prev: any) => ({ ...prev, name: e.target.value }))
                  }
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
                  {t.wsSpecialtyLabel}
                </label>
                <input
                  type="text"
                  value={workshop.specialty}
                  onChange={(e) =>
                    setWorkshop((prev: any) =>({
                      ...prev,
                      specialty: e.target.value,
                    }))
                  }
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
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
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
                    {t.wsPhoneLabel}
                  </label>
                  <input
                    type="text"
                    value={workshop.phone}
                    onChange={(e) =>
                      setWorkshop((prev: any) =>({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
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
                    {t.wsAddressLabel}
                  </label>
                  <input
                    type="text"
                    value={workshop.address}
                    onChange={(e) =>
                      setWorkshop((prev: any) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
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
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: "10px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.wsRcLabel}
                  </label>
                  <input
                    type="text"
                    value={workshop.rc}
                    onChange={(e) =>
                      setWorkshop((prev: any) => ({ ...prev, rc: e.target.value }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.wsNifLabel}
                  </label>
                  <input
                    type="text"
                    value={workshop.nif}
                    onChange={(e) =>
                      setWorkshop((prev: any) =>({ ...prev, nif: e.target.value }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      marginBottom: "4px",
                    }}
                  >
                    {t.wsAiLabel}
                  </label>
                  <input
                    type="text"
                    value={workshop.ai}
                    onChange={(e) =>
                      setWorkshop((prev: any) => ({ ...prev, ai: e.target.value }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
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
                  onClick={() => setShowSettingsModal(false)}
                  className="btn-secondary"
                >
                  {t.cancelBtn}
                </button>
                <button type="submit" className="btn-primary">
                  {t.wsSaveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
   
