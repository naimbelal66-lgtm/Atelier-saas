"use client";

import React from "react";

export interface DocumentItem {
  id: string;
  doc_number: string;
  doc_type: "facture" | "devis" | string;
  client_name: string | null;
  phone?: string | null;
  total: number;
  advance_paid: number;
  remaining_amount: number;
  currency?: string | null;
  status: string;
}

interface DocumentsListProps {
  documents: DocumentItem[];
  onAddAcompte?: (doc: DocumentItem) => void;
  onPrintPdf?: (doc: DocumentItem) => void;
  onShareWhatsApp?: (doc: DocumentItem) => void;
  onEdit?: (doc: DocumentItem) => void;
  onDelete?: (doc: DocumentItem) => void;
}

function formatMoney(amount: number, currency = "DZD") {
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  })
    .format(amount || 0)
    .replace(/\u202f/g, " ");
  return `${formatted} ${currency || "DZD"}`;
}

export default function DocumentsList({
  documents,
  onAddAcompte,
  onPrintPdf,
  onShareWhatsApp,
  onEdit,
  onDelete,
}: DocumentsListProps) {
  if (!documents.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
        لا توجد وثائق مسجلة حالياً.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. عرض الهاتف: بطاقات منظمة سهلة القراءة */}
      <div className="block space-y-3 md:hidden">
        {documents.map((doc) => {
          const curr = doc.currency || "DZD";
          const isFacture = doc.doc_type?.toLowerCase() === "facture";

          return (
            <div
              key={doc.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs space-y-3"
            >
              {/* السطر العلوي: رقم الوثيقة والنوع والحالة */}
              <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-gray-900 whitespace-nowrap tabular-nums">
                    {doc.doc_number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
                      isFacture
                        ? "bg-blue-50 text-blue-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {isFacture ? "Facture" : "Devis"}
                  </span>
                </div>
                <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
                  {doc.status}
                </span>
              </div>

              {/* معلومات العميل */}
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="truncate font-medium text-gray-900">
                  {doc.client_name || "Client inconnu"}
                </div>
                {doc.phone && (
                  <div
                    dir="ltr"
                    className="text-xs text-gray-500 whitespace-nowrap tabular-nums"
                  >
                    {doc.phone}
                  </div>
                )}
              </div>

              {/* المبالغ المالية في شبكة واضحة */}
              <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2.5 text-xs">
                <div>
                  <div className="text-gray-500">Total</div>
                  <div className="mt-0.5 font-semibold text-gray-900 whitespace-nowrap tabular-nums">
                    {formatMoney(doc.total, curr)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Acompte</div>
                  <div className="mt-0.5 font-semibold text-emerald-700 whitespace-nowrap tabular-nums">
                    {formatMoney(doc.advance_paid, curr)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Reste</div>
                  <div className="mt-0.5 font-semibold text-amber-700 whitespace-nowrap tabular-nums">
                    {formatMoney(doc.remaining_amount, curr)}
                  </div>
                </div>
              </div>

              {/* أزرار الإجراءات */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onAddAcompte && (
                  <button
                    type="button"
                    onClick={() => onAddAcompte(doc)}
                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap"
                  >
                    + Acompte
                  </button>
                )}
                {onPrintPdf && (
                  <button
                    type="button"
                    onClick={() => onPrintPdf(doc)}
                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50 whitespace-nowrap"
                  >
                    Imprimer / PDF
                  </button>
                )}
                {onShareWhatsApp && (
                  <button
                    type="button"
                    onClick={() => onShareWhatsApp(doc)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                  >
                    WhatsApp
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(doc)}
                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap"
                  >
                    Modifier
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(doc)}
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 whitespace-nowrap"
                  >
                    Supprimer
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. عرض الحاسوب: جدول كامل للشاشات المتوسطة والكبيرة */}
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">N° Doc</th>
              <th className="px-4 py-3 whitespace-nowrap">Type</th>
              <th className="px-4 py-3 whitespace-nowrap">Client</th>
              <th className="px-4 py-3 whitespace-nowrap">Montant Total</th>
              <th className="px-4 py-3 whitespace-nowrap">Acompte</th>
              <th className="px-4 py-3 whitespace-nowrap">Reste</th>
              <th className="px-4 py-3 whitespace-nowrap">Statut</th>
              <th className="px-4 py-3 whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {documents.map((doc) => {
              const curr = doc.currency || "DZD";
              const isFacture = doc.doc_type?.toLowerCase() === "facture";

              return (
                <tr key={doc.id} className="hover:bg-gray-50/70">
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap tabular-nums">
                    {doc.doc_number}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        isFacture
                          ? "bg-blue-50 text-blue-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isFacture ? "Facture" : "Devis"}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-medium text-gray-900">
                      {doc.client_name || "Client inconnu"}
                    </div>
                    {doc.phone && (
                      <div
                        dir="ltr"
                        className="text-xs text-gray-500 tabular-nums"
                      >
                        {doc.phone}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap tabular-nums">
                    {formatMoney(doc.total, curr)}
                  </td>
                  <td className="px-4 py-3 text-emerald-700 whitespace-nowrap tabular-nums">
                    {formatMoney(doc.advance_paid, curr)}
                  </td>
                  <td className="px-4 py-3 text-amber-700 whitespace-nowrap tabular-nums">
                    {formatMoney(doc.remaining_amount, curr)}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700 whitespace-nowrap">
                    {doc.status}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {onAddAcompte && (
                        <button
                          type="button"
                          onClick={() => onAddAcompte(doc)}
                          className="rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50"
                        >
                          + Acompte
                        </button>
                      )}
                      {onPrintPdf && (
                        <button
                          type="button"
                          onClick={() => onPrintPdf(doc)}
                          className="rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50"
                        >
                          PDF
                        </button>
                      )}
                      {onShareWhatsApp && (
                        <button
                          type="button"
                          onClick={() => onShareWhatsApp(doc)}
                          className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-800 hover:bg-emerald-100"
                        >
                          WhatsApp
                        </button>
                      )}
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(doc)}
                          className="rounded-md border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50"
                        >
                          Modifier
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(doc)}
                          className="rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-700 hover:bg-red-100"
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}