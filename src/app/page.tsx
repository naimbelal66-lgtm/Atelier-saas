"use client";
import AtelierDocumentsTable from "../components/AtelierDocumentsTable";
import AtelierFiltersBar from "../components/AtelierFiltersBar";
import AtelierStatsGrid from "../components/AtelierStatsGrid";
import AtelierHeader from "../components/AtelierHeader";
import PaymentModal from "../components/PaymentModal";
import SettingsModal from "../components/SettingsModal";
import DocumentFormModal from "../components/DocumentFormModal";
import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  type Lang,
  type FilterTab,
  type WorkshopInfo,
  type ClientRecord,
  type LineItem,
  type DocumentItem,
  HERO_IMAGE_URL,
  dictionary,
} from "./types/atelier";

import DocumentPreviewModal from "../components/DocumentPreviewModal";


function computeStatus(
  total: number,
  advancePaid: number,
  currentStatus: DocumentItem["status"]
): DocumentItem["status"] {
  if (total > 0 && advancePaid >= total) return "paid";
  if (advancePaid > 0) return "partial";
  return currentStatus === "accepted" ? "accepted" : "pending";
}

function cleanLegacyNotes(rawNotes: unknown): {
  notesText: string;
  legacyName?: string;
  legacyPhone?: string;
  legacyItems: LineItem[];
} {
  const str = String(rawNotes || "");
  if (!str.includes("||ITEMS||")) {
    return { notesText: str, legacyItems: [] };
  }
  const [metaPart, itemsJsonPart] = str.split("||ITEMS||");
  const metaParts = (metaPart || "").split(" | ");
  let legacyItems: LineItem[] = [];
  if (itemsJsonPart) {
    try {
      const parsed = JSON.parse(itemsJsonPart);
      if (Array.isArray(parsed)) {
        legacyItems = parsed.map((it, idx) => ({
          id: String(it.id || idx + 1),
          description: String(it.description || ""),
          qty: Number(it.qty) || 1,
          unitPrice: Number(it.unitPrice) || 0,
        }));
      }
    } catch {
      legacyItems = [];
    }
  }
  return {
    notesText: "",
    legacyName: (metaParts[0] || "").trim() || undefined,
    legacyPhone: (metaParts[1] || "").trim() || undefined,
    legacyItems,
  };
}

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("ar");
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authError, setAuthError] = useState<string>("");
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [heroImgBroken, setHeroImgBroken] = useState<boolean>(false);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [dbNote, setDbNote] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");

  const [workshop, setWorkshop] = useState<WorkshopInfo>({
    id: "",
    name: "",
    specialty: "",
    phone: "",
    address: "",
    rc: "",
    nif: "",
    ai: "",
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [newDocType, setNewDocType] = useState<"devis" | "facture">("devis");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [manualTotal, setManualTotal] = useState<number>(0);
  const [advanceInput, setAdvanceInput] = useState<number>(0);

  const [paymentDoc, setPaymentDoc] = useState<DocumentItem | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);

  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  const t = dictionary[lang];
  const isRtl = lang === "ar";

  const focusEmailField = () => {
    setAuthMode("signup");
    setTimeout(() => {
      emailInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      emailInputRef.current?.focus();
    }, 50);
  };

  const ensureWorkshopForUser = async (
    uid: string
  ): Promise<WorkshopInfo | null> => {
    const { data: existingWs, error: wsErr } = await supabase
      .from("workshops")
      .select("*")
      .eq("owner_id", uid)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (wsErr) {
      setDbNote(`تنبيه الورشة: ${wsErr.message}`);
      return null;
    }

    if (existingWs) {
      const info: WorkshopInfo = {
        id: String(existingWs.id),
        name: existingWs.name ? String(existingWs.name) : "",
        specialty: existingWs.specialty ? String(existingWs.specialty) : "",
        phone: existingWs.phone ? String(existingWs.phone) : "",
        address: existingWs.address ? String(existingWs.address) : "",
        rc: existingWs.rc ? String(existingWs.rc) : "",
        nif: existingWs.nif ? String(existingWs.nif) : "",
        ai: existingWs.ai ? String(existingWs.ai) : "",
      };
      setWorkshop(info);
      return info;
    }

    const { data: createdWs, error: insErr } = await supabase
      .from("workshops")
      .insert([
        {
          owner_id: uid,
          name: dictionary[lang].brand,
          specialty: dictionary[lang].subtitle,
        },
      ])
      .select("*")
      .single();

    if (insErr || !createdWs) {
      setDbNote(`تنبيه أثناء إنشاء ملف الورشة: ${insErr?.message || ""}`);
      return null;
    }

    const info: WorkshopInfo = {
      id: String(createdWs.id),
      name: createdWs.name ? String(createdWs.name) : "",
      specialty: createdWs.specialty ? String(createdWs.specialty) : "",
      phone: "",
      address: "",
      rc: "",
      nif: "",
      ai: "",
    };
    setWorkshop(info);
    return info;
  };

  const loadAll = async (uid: string) => {
    const ws = await ensureWorkshopForUser(uid);
    if (!ws?.id) return;

    const [
      { data: docsData, error: docsError },
      { data: clientsData },
      { data: itemsData },
    ] = await Promise.all([
      supabase
        .from("documents")
        .select("*")
        .eq("workshop_id", ws.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("clients")
        .select("id, name, phone")
        .eq("workshop_id", ws.id),
      supabase.from("document_items").select("*"),
    ]);

    const clientMap = new Map<string, { name?: string; phone?: string }>();
    const uniqueClients: ClientRecord[] = [];
    const seenClientKeys = new Set<string>();

    if (Array.isArray(clientsData)) {
      for (const c of clientsData) {
        const cid = String(c.id);
        const cname = c.name ? String(c.name).trim() : "";
        const cphone = c.phone ? String(c.phone).trim() : "—";
        clientMap.set(cid, {
          name: cname || undefined,
          phone: cphone || undefined,
        });
        if (cname) {
          const dedupeKey = `${cname.toLowerCase()}|${cphone.toLowerCase()}`;
          if (!seenClientKeys.has(dedupeKey)) {
            seenClientKeys.add(dedupeKey);
            uniqueClients.push({
              id: cid,
              name: cname,
              phone: cphone || "—",
            });
          }
        }
      }
    }
    setClients(uniqueClients);

    if (docsError) {
      setDbNote(`تنبيه Supabase: ${docsError.message}`);
      return;
    }

    const itemsByDoc = new Map<string, LineItem[]>();
    if (Array.isArray(itemsData)) {
      for (const row of itemsData) {
        const docId = String(row.document_id || "");
        const list = itemsByDoc.get(docId) || [];
        list.push({
          id: String(row.id),
          description: String(row.description || ""),
          qty: Number(row.qty) || 1,
          unitPrice: Number(row.unit_price) || 0,
        });
        itemsByDoc.set(docId, list);
      }
    }

    if (docsData && docsData.length > 0) {
      const mapped: DocumentItem[] = docsData.map(
        (row: Record<string, unknown>) => {
          const docId = String(row.id);
          const cleaned = cleanLegacyNotes(row.notes);
          const cId = row.client_id ? String(row.client_id) : null;
          const clientObj = cId ? clientMap.get(cId) : undefined;
          const directClientName = row.client_name
            ? String(row.client_name)
            : undefined;
          const resolvedName =
            directClientName ||
            clientObj?.name ||
            cleaned.legacyName ||
            "زبون / Client";
          const resolvedPhone =
            clientObj?.phone || cleaned.legacyPhone || "—";
          const dbItems = itemsByDoc.get(docId);
          const resolvedItems =
            dbItems && dbItems.length > 0 ? dbItems : cleaned.legacyItems;

          return {
            id: docId,
            clientId: cId,
            docNumber: String(row.doc_number || "DOC-001"),
            docType: row.doc_type === "facture" ? "facture" : "devis",
            clientName: resolvedName,
            clientPhone: resolvedPhone,
            total: Number(row.total) || 0,
            advancePaid: Number(row.advance_paid) || 0,
            status:
              row.status === "paid" ||
              row.status === "partial" ||
              row.status === "accepted"
                ? row.status
                : "pending",
            date: String(row.created_at || "").slice(0, 10) || "2026-12-09",
            validUntil: row.valid_until
              ? String(row.valid_until).slice(0, 10)
              : null,
            notesText: cleaned.notesText,
            items: resolvedItems,
          };
        }
      );
      setDocs(mapped);
      setDbNote(`متصل بـ Supabase (${mapped.length} وثيقة محفوظة)`);
    } else {
      setDocs([]);
      setDbNote("متصل بـ Supabase — أضف أول وثيقة ليتم حفظها في قاعدة البيانات");
    }
  };

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user || null;
      setUserId(sessionUser?.id || null);
      setUserEmail(sessionUser?.email || "");
      setAuthLoading(false);
      if (sessionUser?.id) {
        loadAll(sessionUser.id);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const sessionUser = session?.user || null;
      setUserId(sessionUser?.id || null);
      setUserEmail(sessionUser?.email || "");
      setAuthLoading(false);
      if (sessionUser?.id) {
        loadAll(sessionUser.id);
      } else {
        setDocs([]);
        setClients([]);
        setWorkshop({
          id: "",
          name: "",
          specialty: "",
          phone: "",
          address: "",
          rc: "",
          nif: "",
          ai: "",
        });
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);

    try {
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) setAuthError(error.message);
      } else {
        const { error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) setAuthError(error.message);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const resetDocModal = () => {
    setEditingDocId(null);
    setSelectedClientId("");
    setNewDocType("devis");
    setClientName("");
    setClientPhone("");
    setValidUntil("");
    setNotesInput("");
    setLineItems([]);
    setManualTotal(0);
    setAdvanceInput(0);
    setShowModal(false);
  };

  const handleOpenCreateModal = () => {
    setEditingDocId(null);
    setSelectedClientId("");
    setNewDocType("devis");
    setClientName("");
    setClientPhone("");
    setValidUntil("");
    setNotesInput("");
    setLineItems([]);
    setManualTotal(0);
    setAdvanceInput(0);
    setShowModal(true);
  };

  const handleOpenEditModal = (doc: DocumentItem) => {
    setEditingDocId(doc.id);
    setSelectedClientId(doc.clientId || "");
    setNewDocType(doc.docType);
    setClientName(doc.clientName);
    setClientPhone(doc.clientPhone === "—" ? "" : doc.clientPhone);
    setValidUntil(doc.validUntil || "");
    setNotesInput(doc.notesText || "");
    setLineItems(doc.items && doc.items.length > 0 ? doc.items : []);
    setManualTotal(doc.total);
    setAdvanceInput(doc.advancePaid);
    setShowModal(true);
  };

  const handleSelectExistingClient = (cid: string) => {
    setSelectedClientId(cid);
    if (!cid) return;
    const found = clients.find((c) => c.id === cid);
    if (found) {
      setClientName(found.name);
      setClientPhone(found.phone === "—" ? "" : found.phone);
    }
  };

  const handleSaveWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    const payload: Record<string, unknown> = {
      owner_id: userId,
      name: workshop.name.trim() || t.brand,
      specialty: workshop.specialty.trim() || null,
      phone: workshop.phone.trim() || null,
      address: workshop.address.trim() || null,
      rc: workshop.rc.trim() || null,
      nif: workshop.nif.trim() || null,
      ai: workshop.ai.trim() || null,
    };
    if (workshop.id) {
      payload.id = workshop.id;
    }

    const { data, error } = await supabase
      .from("workshops")
      .upsert([payload], { onConflict: "id" })
      .select("*")
      .single();

    if (error || !data) {
      setDbNote(`تنبيه أثناء حفظ إعدادات الورشة: ${error?.message || ""}`);
      return;
    }

    setWorkshop({
      id: String(data.id),
      name: payload.name as string,
      specialty: (payload.specialty as string) || "",
      phone: (payload.phone as string) || "",
      address: (payload.address as string) || "",
      rc: (payload.rc as string) || "",
      nif: (payload.nif as string) || "",
      ai: (payload.ai as string) || "",
    });
    setDbNote("تم حفظ هوية وإعدادات الورشة في Supabase بنجاح");
    setShowSettingsModal(false);
  };

  const formatMoney = (amount: number) =>
    `${amount.toLocaleString("fr-DZ")} ${t.currency}`;

  const handleShareWhatsApp = (doc: DocumentItem) => {
    const remaining = Math.max(0, doc.total - doc.advancePaid);
    const wsLabel = workshop.name.trim() || t.brand;
    const labelType = doc.docType === "facture" ? t.typeFacture : t.typeDevis;
    const wsPhoneLine = workshop.phone.trim()
      ? lang === "ar"
        ? `\nهاتف / واتساب الورشة: ${workshop.phone.trim()}`
        : `\nTél / WhatsApp Atelier : ${workshop.phone.trim()}`
      : "";
    const text =
      lang === "ar"
        ? `${wsLabel}\n${labelType}: ${doc.docNumber}\nالزبون: ${doc.clientName}\nالإجمالي: ${formatMoney(doc.total)}\nالتسبيق: ${formatMoney(doc.advancePaid)}\nالمتبقي: ${formatMoney(remaining)}${wsPhoneLine}`
        : `${wsLabel}\n${labelType} : ${doc.docNumber}\nClient : ${doc.clientName}\nTotal : ${formatMoney(doc.total)}\nAcompte : ${formatMoney(doc.advancePaid)}\nReste : ${formatMoney(remaining)}${wsPhoneLine}`;

    const digits = doc.clientPhone.replace(/\D/g, "");
    const normalizedPhone = digits.startsWith("0")
      ? `213${digits.slice(1)}`
      : digits;
    const url = normalizedPhone
      ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const totalAmount = docs.reduce((sum, d) => sum + d.total, 0);
  const totalAdvance = docs.reduce((sum, d) => sum + d.advancePaid, 0);
  const totalRemaining = totalAmount - totalAdvance;

  const itemsSum = lineItems.reduce(
    (sum, item) =>
      sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const activeTotalInput =
    lineItems.length > 0 ? itemsSum : Number(manualTotal) || 0;
  const computedRemaining = Math.max(
    0,
    activeTotalInput - (Number(advanceInput) || 0)
  );

  const filteredDocs = docs.filter((doc) => {
    const remaining = Math.max(0, doc.total - doc.advancePaid);
    const matchesTab =
      filterTab === "all" ||
      (filterTab === "devis" && doc.docType === "devis") ||
      (filterTab === "facture" && doc.docType === "facture") ||
      (filterTab === "unpaid" && remaining > 0);

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      doc.clientName.toLowerCase().includes(q) ||
      doc.clientPhone.toLowerCase().includes(q) ||
      doc.docNumber.toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      {
        id: String(Date.now() + Math.random()),
        description: "",
        qty: 1,
        unitPrice: 0,
      },
    ]);
  };

  const updateLineItem = (
    id: string,
    field: "description" | "qty" | "unitPrice",
    value: string | number
  ) => {
    setLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeLineItem = (id: string) => {
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleConvertToInvoice = async (id: string) => {
    const target = docs.find((d) => d.id === id);
    if (!target) return;

    const nextNumber = target.docNumber.replace("DEV-", "FAC-");
    const nextStatus = computeStatus(
      target.total,
      target.advancePaid,
      "accepted"
    );

    const { error } = await supabase
      .from("documents")
      .update({
        doc_type: "facture",
        doc_number: nextNumber,
        status: nextStatus,
      })
      .eq("id", id);

    if (error) {
      setDbNote(`تنبيه أثناء التحويل: ${error.message}`);
      return;
    }

    setDocs((prev) =>
      prev.map((doc) =>
        doc.id === id
          ? {
              ...doc,
              docType: "facture",
              docNumber: nextNumber,
              status: nextStatus,
            }
          : doc
      )
    );
    setDbNote(`تم تحويل ${nextNumber} إلى فاتورة في Supabase`);
  };

  const handleDeleteDoc = async (doc: DocumentItem) => {
    if (!window.confirm(t.confirmDelete)) return;

    await supabase.from("document_items").delete().eq("document_id", doc.id);
    const { error } = await supabase.from("documents").delete().eq("id", doc.id);

    if (error) {
      setDbNote(`تنبيه أثناء الحذف: ${error.message}`);
      return;
    }

    setDocs((prev) => prev.filter((d) => d.id !== doc.id));
    if (previewDoc?.id === doc.id) setPreviewDoc(null);
    setDbNote(`تم حذف الوثيقة ${doc.docNumber} من Supabase`);
  };

  const handleOpenPaymentModal = (doc: DocumentItem) => {
    const rem = Math.max(0, doc.total - doc.advancePaid);
    setPaymentDoc(doc);
    setPaymentAmount(rem);
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentDoc) return;

    const added = Math.max(0, Number(paymentAmount) || 0);
    const nextAdvance = Math.min(paymentDoc.total, paymentDoc.advancePaid + added);
    const nextRemaining = Math.max(0, paymentDoc.total - nextAdvance);
    const nextStatus = computeStatus(
      paymentDoc.total,
      nextAdvance,
      paymentDoc.status
    );

    const { error } = await supabase
      .from("documents")
      .update({
        advance_paid: nextAdvance,
        remaining_amount: nextRemaining,
        status: nextStatus,
      })
      .eq("id", paymentDoc.id);

    if (error) {
      setDbNote(`تنبيه أثناء تحديث الدفعة: ${error.message}`);
      return;
    }

    setDocs((prev) =>
      prev.map((d) =>
        d.id === paymentDoc.id
          ? {
              ...d,
              advancePaid: nextAdvance,
              status: nextStatus,
            }
          : d
      )
    );
    setDbNote(`تم تحديث التسبيق للوثيقة ${paymentDoc.docNumber} في Supabase`);
    setPaymentDoc(null);
    setPaymentAmount(0);
  };

  const resolveOrCreateClient = async (
    finalName: string,
    finalPhone: string,
    existingId?: string | null
  ): Promise<string | null> => {
    if (!workshop.id) return null;
    const cleanPhone = finalPhone === "—" ? null : finalPhone;
    const match = clients.find(
      (c) =>
        c.name.toLowerCase() === finalName.toLowerCase() &&
        ((c.phone === "—" ? null : c.phone) || "") === (cleanPhone || "")
    );

    if (match) return match.id;
    if (existingId && clients.some((c) => c.id === existingId)) {
      await supabase
        .from("clients")
        .update({ name: finalName, phone: cleanPhone })
        .eq("id", existingId);
      setClients((prev) =>
        prev.map((c) =>
          c.id === existingId
            ? { ...c, name: finalName, phone: finalPhone }
            : c
        )
      );
      return existingId;
    }

    const { data: clientRow, error: clientError } = await supabase
      .from("clients")
      .insert([
        {
          workshop_id: workshop.id,
          name: finalName,
          phone: cleanPhone,
        },
      ])
      .select("id")
      .single();

    if (!clientError && clientRow?.id) {
      const newCid = String(clientRow.id);
      setClients((prev) => [
        { id: newCid, name: finalName, phone: finalPhone },
        ...prev,
      ]);
      return newCid;
    }
    return existingId || null;
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workshop.id) return;

    const safeTotal = Math.max(0, activeTotalInput);
    const safeAdvance = Math.min(
      safeTotal,
      Math.max(0, Number(advanceInput) || 0)
    );
    const safeRemaining = Math.max(0, safeTotal - safeAdvance);

    const finalName =
      clientName.trim() || (isRtl ? "زبون جديد" : "Nouveau Client");
    const finalPhone = clientPhone.trim() || "—";
    const finalNotes = notesInput.trim();

    const cleanedItems: LineItem[] =
      lineItems.length > 0
        ? lineItems.map((it, idx) => ({
            id: it.id || String(idx + 1),
            description: it.description.trim() || t.defaultWorkItem,
            qty: Math.max(1, Number(it.qty) || 1),
            unitPrice: Math.max(0, Number(it.unitPrice) || 0),
          }))
        : [
            {
              id: "1",
              description: t.defaultWorkItem,
              qty: 1,
              unitPrice: safeTotal,
            },
          ];

    if (editingDocId) {
      const existingDoc = docs.find((d) => d.id === editingDocId);
      const nextStatus = computeStatus(
        safeTotal,
        safeAdvance,
        existingDoc?.status || "pending"
      );
      const resolvedCid = await resolveOrCreateClient(
        finalName,
        finalPhone,
        selectedClientId || existingDoc?.clientId || null
      );

      const { error } = await supabase
        .from("documents")
        .update({
          client_id: resolvedCid,
          client_name: finalName,
          doc_type: newDocType,
          status: nextStatus,
          subtotal: safeTotal,
          total: safeTotal,
          advance_paid: safeAdvance,
          remaining_amount: safeRemaining,
          valid_until: validUntil ? validUntil : null,
          notes: finalNotes || null,
        })
        .eq("id", editingDocId);

      if (error) {
        setDbNote(`تنبيه أثناء التحديث: ${error.message}`);
        return;
      }

      await supabase
        .from("document_items")
        .delete()
        .eq("document_id", editingDocId);
      await supabase.from("document_items").insert(
        cleanedItems.map((it) => ({
          document_id: editingDocId,
          description: it.description,
          qty: it.qty,
          unit_price: it.unitPrice,
          line_total: it.qty * it.unitPrice,
        }))
      );

      setDocs((prev) =>
        prev.map((d) =>
          d.id === editingDocId
            ? {
                ...d,
                clientId: resolvedCid,
                docType: newDocType,
                clientName: finalName,
                clientPhone: finalPhone,
                total: safeTotal,
                advancePaid: safeAdvance,
                status: nextStatus,
                validUntil: validUntil ? validUntil : null,
                notesText: finalNotes,
                items: cleanedItems,
              }
            : d
        )
      );
      setDbNote("تم تحديث بيانات الوثيقة وبنودها في Supabase");
      resetDocModal();
      return;
    }

    const status = computeStatus(safeTotal, safeAdvance, "pending");
    const prefix = newDocType === "facture" ? "FAC" : "DEV";
    const nextNum = String(docs.length + 1).padStart(3, "0");
    const docNumber = `${prefix}-2026-${nextNum}`;

    const createdClientId = await resolveOrCreateClient(
      finalName,
      finalPhone,
      selectedClientId || null
    );

    const { data, error } = await supabase
      .from("documents")
      .insert([
        {
          workshop_id: workshop.id,
          client_id: createdClientId,
          client_name: finalName,
          doc_number: docNumber,
          doc_type: newDocType,
          doc_lang: lang,
          status,
          currency: "DZD",
          subtotal: safeTotal,
          total: safeTotal,
          advance_paid: safeAdvance,
          remaining_amount: safeRemaining,
          valid_until: validUntil ? validUntil : null,
          notes: finalNotes || null,
        },
      ])
      .select()
      .single();

    if (error) {
      setDbNote(`تنبيه أثناء الحفظ في Supabase: ${error.message}`);
      return;
    }

    if (data?.id) {
      await supabase.from("document_items").insert(
        cleanedItems.map((it) => ({
          document_id: data.id,
          description: it.description,
          qty: it.qty,
          unit_price: it.unitPrice,
          line_total: it.qty * it.unitPrice,
        }))
      );

      const savedItem: DocumentItem = {
        id: String(data.id),
        clientId: createdClientId,
        docNumber: String(data.doc_number),
        docType: data.doc_type === "facture" ? "facture" : "devis",
        clientName: finalName,
        clientPhone: finalPhone,
        total: Number(data.total) || safeTotal,
        advancePaid: Number(data.advance_paid) || safeAdvance,
        status,
        date: new Date().toISOString().slice(0, 10),
        validUntil: validUntil ? validUntil : null,
        notesText: finalNotes,
        items: cleanedItems,
      };
      setDocs((prev) => [savedItem, ...prev]);
      setDbNote(`تم حفظ الوثيقة ${docNumber} وربط الزبون والبنود في Supabase`);
    }

    resetDocModal();
  };

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: t.filterAll },
    { key: "devis", label: t.filterDevis },
    { key: "facture", label: t.filterFacture },
    { key: "unpaid", label: t.filterUnpaid },
  ];

  const activeWorkshopName = workshop.name.trim() || t.brand;
  const activeWorkshopSub = workshop.specialty.trim() || t.subtitle;

  if (authLoading) {
    return (
      <div
        dir={isRtl ? "rtl" : "ltr"}
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "15px",
          color: "#475569",
        }}
      >
        {t.authLoading}
      </div>
    );
  }

  if (!userId) {
    return (
      <div
        dir={isRtl ? "rtl" : "ltr"}
        style={{ minHeight: "100vh", background: "#f8fafc" }}
      >
        <header className="atelier-header">
          <div>
            <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>
              {t.brand}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "fr" : "ar")}
            className="btn-secondary"
          >
            🌐 {t.switchLang}
          </button>
        </header>

        <div
          style={{
            maxWidth: "1100px",
            margin: "0 auto",
            padding: "28px 16px 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "28px",
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <span
                className="badge"
                style={{
                  background: "#fef3c7",
                  color: "#92400e",
                  marginBottom: "10px",
                  display: "inline-block",
                }}
              >
                {t.heroBadge} • العربية / Français
              </span>
              <h2
                style={{
                  margin: "0 0 10px",
                  fontSize: "28px",
                  fontWeight: 800,
                  lineHeight: 1.3,
                  color: "#0f172a",
                }}
              >
                {t.heroTitle}
              </h2>
              <p
                style={{
                  margin: "0 0 16px",
                  fontSize: "14px",
                  lineHeight: 1.65,
                  color: "#475569",
                }}
              >
                {t.heroDesc}
              </p>

              <button
                type="button"
                onClick={focusEmailField}
                className="btn-primary"
                style={{ padding: "10px 18px", fontSize: "14px" }}
              >
                {t.tryFreeBtn}
              </button>
            </div>

            {/* صورة جذابة للورشات والحرفيين */}
            <div
              className="atelier-card"
              style={{ padding: 0, overflow: "hidden" }}
            >
              {!heroImgBroken ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt={t.heroVisualCaption}
                  onError={() => setHeroImgBroken(true)}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              ) : (
                <div
                  style={{
                    height: "160px",
                    background:
                      "linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #d97706 100%)",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "16px",
                    padding: "16px",
                    textAlign: "center",
                  }}
                >
                  {t.heroVisualCaption}
                </div>
              )}
              <div
                style={{
                  padding: "10px 14px",
                  background: "#0f172a",
                  color: "#f8fafc",
                  fontSize: "12px",
                  fontWeight: 600,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>{t.heroVisualCaption}</span>
                <span>Devis • Facture • PDF</span>
              </div>
            </div>

            {/* شريط كل التخصصات الحرفية */}
            <div
              className="atelier-card"
              style={{
                padding: "12px 14px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#334155",
                  width: "100%",
                  marginBottom: "2px",
                }}
              >
                {t.specialtiesLabel}
              </span>
              {t.specialtiesList.map((spec) => (
                <span
                  key={spec}
                  className="badge"
                  style={{
                    background: "#eff6ff",
                    color: "#1d4ed8",
                    fontSize: "12px",
                  }}
                >
                  {spec}
                </span>
              ))}
            </div>

            {/* بطاقة بصرية تفاعلية: نموذج فاتورة / عرض سعر حقيقية */}
            <div
              className="atelier-card"
              style={{
                border: "1px solid #cbd5e1",
                background: "#ffffff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: "10px",
                  marginBottom: "10px",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <div>
                  <span
                    className="badge"
                    style={{
                      background: "#fef3c7",
                      color: "#92400e",
                      marginBottom: "4px",
                      display: "inline-block",
                    }}
                  >
                    {t.sampleBadge}
                  </span>
                  <div style={{ fontSize: "13px", fontWeight: 700 }}>
                    {t.sampleDocType}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    fontSize: "14px",
                    color: "#0f172a",
                  }}
                >
                  {t.sampleDocNum}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "12px",
                  color: "#475569",
                  marginBottom: "12px",
                }}
              >
                <span>{t.sampleClient}</span>
                <span>{t.sampleWork}</span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(120px, 1fr))",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    background: "#f8fafc",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div style={{ fontSize: "11px", color: "#64748b" }}>
                    {t.sampleTotalLabel}
                  </div>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#0f172a",
                      marginTop: "3px",
                    }}
                  >
                    {t.sampleTotalVal}
                  </div>
                </div>

                <div
                  style={{
                    background: "#f0fdf4",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #bbf7d0",
                  }}
                >
                  <div style={{ fontSize: "11px", color: "#15803d" }}>
                    {t.sampleAdvanceLabel}
                  </div>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#059669",
                      marginTop: "3px",
                    }}
                  >
                    {t.sampleAdvanceVal}
                  </div>
                </div>

                <div
                  style={{
                    background: "#fffbeb",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #fde68a",
                  }}
                >
                  <div style={{ fontSize: "11px", color: "#b45309" }}>
                    {t.sampleRemainingLabel}
                  </div>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#d97706",
                      marginTop: "3px",
                    }}
                  >
                    {t.sampleRemainingVal}
                  </div>
                </div>

                <div
                  style={{
                    background: "#eff6ff",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #bfdbfe",
                  }}
                >
                  <div style={{ fontSize: "11px", color: "#1d4ed8" }}>
                    {t.sampleStatusLabel}
                  </div>
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#1e40af",
                      marginTop: "3px",
                    }}
                  >
                    {t.sampleStatusVal}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="atelier-card"
            style={{ width: "100%", maxWidth: "430px", margin: "0 auto" }}
          >
            <h3 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: 700 }}>
              {authMode === "login" ? t.authLoginTitle : t.authSignupTitle}
            </h3>
            <p
              style={{
                margin: "0 0 16px",
                fontSize: "12px",
                color: "#64748b",
              }}
            >
              {t.subtitle}
            </p>

            <form
              onSubmit={handleAuthSubmit}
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
                  {t.authEmailLabel}
                </label>
                <input
                  ref={emailInputRef}
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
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
                  {t.authPasswordLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>

              {authError && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#dc2626",
                    background: "#fef2f2",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    border: "1px solid #fecaca",
                  }}
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="btn-primary"
                style={{ width: "100%", marginTop: "4px" }}
              >
                {authMode === "login" ? t.authLoginBtn : t.authSignupBtn}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setAuthError("");
                setAuthMode(authMode === "login" ? "signup" : "login");
              }}
              style={{
                background: "none",
                border: "none",
                color: "#2563eb",
                fontSize: "12px",
                marginTop: "12px",
                cursor: "pointer",
                width: "100%",
                textAlign: "center",
              }}
            >
              {authMode === "login"
                ? t.authSwitchToSignup
                : t.authSwitchToLogin}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir={isRtl ? "rtl" : "ltr"} style={{ minHeight: "100vh" }}>
      <style>{`
        @page { margin: 12mm; }
        @media print {
          .no-print { display: none !important; }
          body { background: #ffffff !important; }
          .print-sheet { box-shadow: none !important; border: none !important; max-width: 100% !important; padding: 0 !important; }
        }
      `}</style>

     <AtelierHeader
  t={t}
  activeWorkshopName={activeWorkshopName}
  activeWorkshopSub={activeWorkshopSub}
  userEmail={userEmail}
  dbNote={dbNote}
  handleLogout={handleLogout}
  setShowSettingsModal={setShowSettingsModal}
  setLang={setLang}
  lang={lang}
  handleOpenCreateModal={handleOpenCreateModal}
/>

      <main className="atelier-container no-print">
       <AtelierStatsGrid
  t={t}
  formatMoney={formatMoney}
  totalAmount={totalAmount}
  totalAdvance={totalAdvance}
  totalRemaining={totalRemaining}
/>

        <AtelierFiltersBar
  t={t}
  filterTabs={filterTabs}
  filterTab={filterTab}
  setFilterTab={setFilterTab}
  searchQuery={searchQuery}
  setSearchQuery={setSearchQuery}
/>

        <AtelierDocumentsTable
  t={t}
  filteredDocs={filteredDocs}
  formatMoney={formatMoney}
  setPreviewDoc={setPreviewDoc}
  handleOpenPaymentModal={handleOpenPaymentModal}
  handleConvertToInvoice={handleConvertToInvoice}
  handleShareWhatsApp={handleShareWhatsApp}
  handleOpenEditModal={handleOpenEditModal}
  handleDeleteDoc={handleDeleteDoc}
/>
         </main>
                <SettingsModal
  showSettingsModal={showSettingsModal}
  setShowSettingsModal={setShowSettingsModal}
  t={t}
  workshop={workshop}
  setWorkshop={setWorkshop}
  handleSaveWorkshop={handleSaveWorkshop}
/>      
     
     <PaymentModal
  paymentDoc={paymentDoc}
  setPaymentDoc={setPaymentDoc}
  paymentAmount={paymentAmount}
  setPaymentAmount={setPaymentAmount}
  handleConfirmPayment={handleConfirmPayment}
  formatMoney={formatMoney}
  t={t}
/>
     
      <DocumentFormModal
  showModal={showModal}
  editingDocId={editingDocId}
  t={t}
  clients={clients}
  selectedClientId={selectedClientId}
  setSelectedClientId={setSelectedClientId}
  handleSelectExistingClient={handleSelectExistingClient}
  newDocType={newDocType}
  setNewDocType={setNewDocType}
  validUntil={validUntil}
  setValidUntil={setValidUntil}
  clientName={clientName}
  setClientName={setClientName}
  clientPhone={clientPhone}
  setClientPhone={setClientPhone}
  addLineItem={addLineItem}
  lineItems={lineItems}
  updateLineItem={updateLineItem}
  removeLineItem={removeLineItem}
  manualTotal={manualTotal}
  setManualTotal={setManualTotal}
  formatMoney={formatMoney}
  itemsSum={itemsSum}
  advanceInput={advanceInput}
  setAdvanceInput={setAdvanceInput}
  notesInput={notesInput}
  setNotesInput={setNotesInput}
  computedRemaining={computedRemaining}
  resetDocModal={resetDocModal}
  handleSaveDoc={handleSaveDoc}
/>
    <DocumentPreviewModal
  previewDoc={previewDoc}
  setPreviewDoc={setPreviewDoc}
  t={t}
  activeWorkshopName={activeWorkshopName}
  activeWorkshopSub={activeWorkshopSub}
  workshop={workshop}
  isRtl={isRtl}
  formatMoney={formatMoney}
/>
    </div>
  );
}