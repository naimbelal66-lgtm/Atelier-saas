"use client";

import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

type Lang = "ar" | "fr";
type FilterTab = "all" | "devis" | "facture" | "unpaid";

type WorkshopInfo = {
  id: string;
  name: string;
  specialty: string;
  phone: string;
  address: string;
  rc: string;
  nif: string;
  ai: string;
};

type ClientRecord = {
  id: string;
  name: string;
  phone: string;
};

type LineItem = {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
};

type DocumentItem = {
  id: string;
  clientId?: string | null;
  docNumber: string;
  docType: "devis" | "facture";
  clientName: string;
  clientPhone: string;
  total: number;
  advancePaid: number;
  status: "pending" | "accepted" | "partial" | "paid";
  date: string;
  validUntil?: string | null;
  notesText: string;
  items: LineItem[];
};

const HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80";

const dictionary = {
  ar: {
    brand: "أُتولييه برو — Atelier Pro",
    subtitle: "تسيير عروض الأسعار والفواتير للورشات والحرفيين",
    switchLang: "Français",
    settingsBtn: "⚙️ إعدادات الورشة",
    logoutBtn: "خروج",
    newDoc: "+ عرض سعر / فاتورة جديدة",
    totalQuotes: "إجمالي عروض الأسعار والفواتير",
    totalAdvances: "التسبيقات المقبوضة (Acompte)",
    remainingBalance: "المبالغ المتبقية للتحصيل",
    recentDocs: "آخر عروض الأسعار والفواتير",
    searchPlaceholder: "ابحث باسم الزبون، الهاتف، أو رقم الوثيقة...",
    filterAll: "الكل",
    filterDevis: "عروض أسعار",
    filterFacture: "فواتير",
    filterUnpaid: "غير خالصة",
    noResults: "لا توجد وثائق مطابقة للبحث أو الفلترة الحالية.",
    colNum: "الرقم",
    colType: "النوع",
    colClient: "الزبون",
    colTotal: "المبلغ الإجمالي",
    colAdvance: "التسبيق",
    colRemaining: "المتبقي",
    colStatus: "الحالة",
    colAction: "إجراء",
    typeDevis: "عرض سعر (Devis)",
    typeFacture: "فاتورة (Facture)",
    statusPending: "قيد الانتظار",
    statusAccepted: "مقبول",
    statusPartial: "تسبيق مدفوع",
    statusPaid: "خالص",
    addPayment: "+ دفعة",
    convertToInvoice: "تحويل إلى فاتورة",
    editBtn: "تعديل",
    deleteBtn: "حذف",
    whatsappBtn: "واتساب",
    confirmDelete: "هل أنت متأكد من حذف هذه الوثيقة نهائياً؟",
    printBtn: "طباعة / PDF",
    currency: "دج",
    modalTitle: "إنشاء عرض سعر أو فاتورة جديدة",
    editModalTitle: "تعديل الوثيقة",
    savedClientLabel: "اختيار زبون مسجّل مسبقاً (اختياري)",
    newClientOption: "— زبون جديد (إدخال يدوي) —",
    docTypeLabel: "نوع الوثيقة",
    clientNameLabel: "اسم الزبون / المؤسسة",
    clientPhoneLabel: "رقم الهاتف",
    validUntilLabel: "صالح حتى / تاريخ الاستحقاق (اختياري)",
    itemsTitle: "تفاصيل الأشغال / البنود (اختياري)",
    itemsHelp:
      "أضف بنداً لحساب المجموع تلقائياً (الكمية × سعر الوحدة)، أو اتركه فارغاً واكتب المبلغ الإجمالي مباشرة.",
    addItemBtn: "+ إضافة بند",
    itemDescPlaceholder: "البيان (مثال: باب حديدي / نجارة)",
    itemQtyLabel: "الكمية",
    itemPriceLabel: "سعر الوحدة (دج)",
    notesLabel: "ملاحظات الوثيقة (اختياري)",
    notesPlaceholder: "مثال: التسليم خلال أسبوع، الدفع عند الاستلام...",
    totalLabel: "المبلغ الإجمالي (دج)",
    advanceLabel: "التسبيق المدفوع Acompte (دج)",
    remainingPreview: "المبلغ المتبقي تلقائياً",
    saveBtn: "حفظ في Supabase",
    updateBtn: "حفظ التعديلات",
    cancelBtn: "إلغاء",
    paymentModalTitle: "إضافة دفعة جديدة (Acompte)",
    paymentRemainingLabel: "المتبقي الحالي",
    paymentInputLabel: "قيمة الدفعة المضافة (دج)",
    paymentSaveBtn: "تأكيد الدفعة",
    previewTitle: "معاينة الوثيقة للطباعة / PDF",
    printNowBtn: "🖨️ طباعة / حفظ PDF",
    closePreviewBtn: "إغلاق",
    issueDateLabel: "تاريخ الإصدار",
    expiryDateLabel: "تاريخ الصلاحية",
    itemColDesc: "البيان / العمل",
    itemColQty: "الكمية",
    itemColUnit: "سعر الوحدة",
    itemColSub: "المجموع الجزئي",
    defaultWorkItem: "أشغال ورشة متفق عليها",
    wsModalTitle: "هوية وإعدادات الورشة",
    wsModalSub:
      "تظهر هذه البيانات تلقائياً في ترويسة عروض الأسعار والفواتير عند الطباعة.",
    wsNameLabel: "اسم الورشة / المؤسسة",
    wsSpecialtyLabel: "التخصص (حدادة، نجارة، ألمنيوم...)",
    wsPhoneLabel: "هاتف / واتساب الورشة",
    wsAddressLabel: "العنوان / الولاية",
    wsRcLabel: "رقم السجل التجاري RC (اختياري)",
    wsNifLabel: "الرقم الجبائي NIF (اختياري)",
    wsAiLabel: "رقم المادة AI (اختياري)",
    wsSaveBtn: "حفظ بيانات الورشة",
    authLoginTitle: "تسجيل الدخول إلى حساب الورشة",
    authSignupTitle: "إنشاء حساب ورشة جديد",
    authEmailLabel: "البريد الإلكتروني",
    authPasswordLabel: "كلمة المرور",
    authLoginBtn: "دخول",
    authSignupBtn: "إنشاء الحساب",
    authSwitchToSignup: "ليس لديك حساب؟ أنشئ حساباً جديداً",
    authSwitchToLogin: "لديك حساب بالفعل؟ سجّل الدخول",
    authLoading: "جاري التحقق من الجلسة...",
    heroBadge: "منصة الورشات والحرفيين • Devis & Factures",
    heroTitle: "نظّم عروض الأسعار، الفواتير، والتسبيقات في دقائق",
    heroDesc:
      "أداة عملية ثنائية اللغة (عربي / فرنسي) للورشات والحرفيين لإصدار Devis و Facture بالدينار الجزائري، متابعة التسبيقات (Acompte) والباقي، وطباعة PDF أو الإرسال عبر واتساب.",
    heroVisualCaption: "إدارة احترافية للأشغال والتسبيقات للورشات والحرفيين",
    tryFreeBtn: "جرّب الآن مجاناً",
    specialtiesLabel: "كل التخصصات الحرفية والورشات:",
    specialtiesList: [
      "الحدادة واللحام",
      "النجارة الخشبية",
      "الألمنيوم و PVC",
      "الكهرباء الصناعية والمنزلية",
      "الصيانة العامة",
      "الميكانيك والسيارات",
      "التبريد والتكييف",
      "الرصاص والصحية",
      "الطلاء والديكور",
      "الطباعة والخط",
    ],
    sampleBadge: "نموذج وثيقة حقيقية",
    sampleDocNum: "FAC-2026-001",
    sampleDocType: "فاتورة أشغال • Facture",
    sampleClient: "الزبون: ورشة الأمل / M. Karim",
    sampleWork: "باب حديدي مدعّم + تركيب",
    sampleTotalLabel: "المبلغ الإجمالي",
    sampleTotalVal: "85,000 دج",
    sampleAdvanceLabel: "التسبيق (Acompte)",
    sampleAdvanceVal: "35,000 دج",
    sampleRemainingLabel: "المبلغ المتبقي",
    sampleRemainingVal: "50,000 دج",
    sampleStatusLabel: "حالة الدفع",
    sampleStatusVal: "تسبيق مدفوع",
  },
  fr: {
    brand: "Atelier Pro — أُتولييه برو",
    subtitle: "Gestion des Devis & Factures pour Ateliers et Artisans",
    switchLang: "العربية",
    settingsBtn: "⚙️ Paramètres Atelier",
    logoutBtn: "Déconnexion",
    newDoc: "+ Nouveau Devis / Facture",
    totalQuotes: "Total des Devis & Factures",
    totalAdvances: "Acomptes Encaissés",
    remainingBalance: "Reste à Encaisser",
    recentDocs: "Derniers Devis et Factures",
    searchPlaceholder: "Rechercher client, téléphone ou N° doc...",
    filterAll: "Tous",
    filterDevis: "Devis",
    filterFacture: "Factures",
    filterUnpaid: "Non payés",
    noResults: "Aucun document ne correspond à votre recherche.",
    colNum: "N° Doc",
    colType: "Type",
    colClient: "Client",
    colTotal: "Montant Total",
    colAdvance: "Acompte",
    colRemaining: "Reste",
    colStatus: "Statut",
    colAction: "Action",
    typeDevis: "Devis",
    typeFacture: "Facture",
    statusPending: "En attente",
    statusAccepted: "Accepté",
    statusPartial: "Acompte versé",
    statusPaid: "Payé",
    addPayment: "+ Acompte",
    convertToInvoice: "Convertir en Facture",
    editBtn: "Modifier",
    deleteBtn: "Supprimer",
    whatsappBtn: "WhatsApp",
    confirmDelete: "Voulez-vous vraiment supprimer ce document ?",
    printBtn: "Imprimer / PDF",
    currency: "DZD",
    modalTitle: "Nouveau Devis ou Facture",
    editModalTitle: "Modifier le document",
    savedClientLabel: "Choisir un client enregistré (optionnel)",
    newClientOption: "— Nouveau client (saisie manuelle) —",
    docTypeLabel: "Type de document",
    clientNameLabel: "Nom du client / entreprise",
    clientPhoneLabel: "Téléphone",
    validUntilLabel: "Valable jusqu'au / Échéance (optionnel)",
    itemsTitle: "Détails des travaux / lignes (optionnel)",
    itemsHelp:
      "Ajoutez une ligne pour calculer le total automatiquement (Qté × Prix unit.), ou saisissez le montant total directement.",
    addItemBtn: "+ Ajouter une ligne",
    itemDescPlaceholder: "Désignation (ex: Menuiserie / Soudure)",
    itemQtyLabel: "Qté",
    itemPriceLabel: "Prix unit. (DZD)",
    notesLabel: "Notes du document (optionnel)",
    notesPlaceholder: "Ex: Livraison sous 5 jours, pose incluse...",
    totalLabel: "Montant total (DZD)",
    advanceLabel: "Acompte versé (DZD)",
    remainingPreview: "Reste à payer (calcul auto)",
    saveBtn: "Enregistrer dans Supabase",
    updateBtn: "Mettre à jour",
    cancelBtn: "Annuler",
    paymentModalTitle: "Ajouter un versement (Acompte)",
    paymentRemainingLabel: "Reste actuel",
    paymentInputLabel: "Montant du versement (DZD)",
    paymentSaveBtn: "Valider le versement",
    previewTitle: "Aperçu du document — Impression / PDF",
    printNowBtn: "🖨️ Imprimer / Enregistrer PDF",
    closePreviewBtn: "Fermer",
    issueDateLabel: "Date d'émission",
    expiryDateLabel: "Date de validité",
    itemColDesc: "Désignation",
    itemColQty: "Qté",
    itemColUnit: "Prix Unit.",
    itemColSub: "Sous-total",
    defaultWorkItem: "Prestation d'atelier convenue",
    wsModalTitle: "Identité & Paramètres de l'Atelier",
    wsModalSub:
      "Ces informations s'affichent automatiquement sur vos devis et factures imprimés.",
    wsNameLabel: "Nom de l'atelier / entreprise",
    wsSpecialtyLabel: "Spécialité (Menuiserie, Ferronnerie, Aluminium...)",
    wsPhoneLabel: "Tél / WhatsApp de l'atelier",
    wsAddressLabel: "Adresse / Wilaya",
    wsRcLabel: "N° Registre de Commerce RC (optionnel)",
    wsNifLabel: "Identifiant Fiscal NIF (optionnel)",
    wsAiLabel: "Article d'Imposition AI (optionnel)",
    wsSaveBtn: "Enregistrer l'atelier",
    authLoginTitle: "Connexion à l'espace Atelier",
    authSignupTitle: "Créer un compte Atelier",
    authEmailLabel: "Adresse e-mail",
    authPasswordLabel: "Mot de passe",
    authLoginBtn: "Se connecter",
    authSignupBtn: "Créer le compte",
    authSwitchToSignup: "Pas encore de compte ? Créer un compte",
    authSwitchToLogin: "Déjà inscrit ? Se connecter",
    authLoading: "Vérification de la session...",
    heroBadge: "Plateforme Ateliers & Artisans • Devis & Factures",
    heroTitle: "Gérez vos Devis, Factures et Acomptes en quelques minutes",
    heroDesc:
      "Un outil bilingue (Arabe / Français) pour ateliers et artisans afin d'éditer Devis et Factures en DZD, suivre les acomptes et le reste, imprimer en PDF ou envoyer sur WhatsApp.",
    heroVisualCaption: "Gestion professionnelle des travaux et acomptes pour ateliers",
    tryFreeBtn: "Essayer gratuitement",
    specialtiesLabel: "Tous les corps de métier et ateliers :",
    specialtiesList: [
      "Ferronnerie & Soudure",
      "Menuiserie Bois",
      "Aluminium & PVC",
      "Électricité",
      "Maintenance",
      "Mécanique Auto",
      "Climatisation & Froid",
      "Plomberie & Sanitaire",
      "Peinture & Décoration",
      "Impression & Signalétique",
    ],
    sampleBadge: "Exemple de document réel",
    sampleDocNum: "FAC-2026-001",
    sampleDocType: "Facture Travaux • فاتورة أشغال",
    sampleClient: "Client : Atelier El Amel / كريم",
    sampleWork: "Porte métallique renforcée + pose",
    sampleTotalLabel: "Montant Total",
    sampleTotalVal: "85,000 DZD",
    sampleAdvanceLabel: "Acompte",
    sampleAdvanceVal: "35,000 DZD",
    sampleRemainingLabel: "Reste à payer",
    sampleRemainingVal: "50,000 DZD",
    sampleStatusLabel: "Statut",
    sampleStatusVal: "Acompte versé",
  },
};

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

      <main className="atelier-container no-print">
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
            {filterTabs.map((tab) => {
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

        <section className="atelier-table-wrap">
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid #e2e8f0",
              fontWeight: 700,
              fontSize: "16px",
            }}
          >
            {t.recentDocs} ({filteredDocs.length})
          </div>

          <style>{`
            .atelier-mobile-cards { display: flex; flex-direction: column; gap: 12px; }
            .atelier-desktop-table { display: none; }
            @media (min-width: 768px) {
              .atelier-mobile-cards { display: none; }
              .atelier-desktop-table { display: block; overflow-x: auto; }
            }
          `}</style>

          {/* 1. عرض الهاتف: بطاقات منظمة */}
          <div className="atelier-mobile-cards">
            {filteredDocs.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "28px",
                  color: "#64748b",
                  background: "#f8fafc",
                  borderRadius: "10px",
                }}
              >
                {t.noResults}
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const remaining = Math.max(0, doc.total - doc.advancePaid);
                return (
                  <div
                    key={doc.id}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      padding: "14px",
                      background: "#ffffff",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {/* رأس البطاقة: رقم الوثيقة والنوع والحالة */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        borderBottom: "1px solid #f1f5f9",
                        paddingBottom: "8px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontWeight: 700,
                            fontSize: "14px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {doc.docNumber}
                        </span>
                        <span
                          className="badge"
                          style={{
                            background:
                              doc.docType === "facture" ? "#dbeafe" : "#fef3c7",
                            color:
                              doc.docType === "facture" ? "#1e40af" : "#92400e",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {doc.docType === "facture"
                            ? t.typeFacture
                            : t.typeDevis}
                        </span>
                      </div>

                      <span
                        className="badge"
                        style={{
                          background:
                            doc.status === "paid" ? "#d1fae5" : "#f1f5f9",
                          color:
                            doc.status === "paid" ? "#065f46" : "#334155",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.status === "paid"
                          ? t.statusPaid
                          : doc.status === "partial"
                          ? t.statusPartial
                          : doc.status === "accepted"
                          ? t.statusAccepted
                          : t.statusPending}
                      </span>
                    </div>

                    {/* معلومات الزبون والهاتف */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                        {doc.clientName}
                      </span>
                      <span
                        dir="ltr"
                        style={{
                          fontSize: "13px",
                          color: "#64748b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doc.clientPhone}
                      </span>
                    </div>

                    {/* شبكة المبالغ المالية */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: "6px",
                        background: "#f8fafc",
                        padding: "10px 8px",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    >
                      <div>
                        <div style={{ color: "#64748b", marginBottom: "2px" }}>
                          {t.colTotal}
                        </div>
                        <div style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                          {formatMoney(doc.total)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", marginBottom: "2px" }}>
                          {t.colAdvance}
                        </div>
                        <div
                          style={{
                            color: "#059669",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatMoney(doc.advancePaid)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", marginBottom: "2px" }}>
                          {t.colRemaining}
                        </div>
                        <div
                          style={{
                            color: "#d97706",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatMoney(remaining)}
                        </div>
                      </div>
                    </div>

                    {/* أزرار الإجراءات */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        paddingTop: "4px",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="btn-secondary"
                        style={{ padding: "6px 10px", fontSize: "12px" }}
                      >
                        {t.printBtn}
                      </button>

                      {remaining > 0 && (
                        <button
                          type="button"
                          onClick={() => handleOpenPaymentModal(doc)}
                          className="btn-secondary"
                          style={{ padding: "6px 10px", fontSize: "12px" }}
                        >
                          {t.addPayment}
                        </button>
                      )}

                      {doc.docType === "devis" && (
                        <button
                          type="button"
                          onClick={() => handleConvertToInvoice(doc.id)}
                          className="btn-dark"
                          style={{ padding: "6px 10px", fontSize: "12px" }}
                        >
                          {t.convertToInvoice}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleShareWhatsApp(doc)}
                        className="btn-secondary"
                        style={{
                          padding: "6px 10px",
                          fontSize: "12px",
                          color: "#15803d",
                        }}
                      >
                        {t.whatsappBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(doc)}
                        className="btn-secondary"
                        style={{ padding: "6px 10px", fontSize: "12px" }}
                      >
                        {t.editBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(doc)}
                        className="btn-secondary"
                        style={{
                          padding: "6px 10px",
                          fontSize: "12px",
                          color: "#dc2626",
                        }}
                      >
                        {t.deleteBtn}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* 2. عرض الحاسوب: الجدول الكامل */}
          <div className="atelier-desktop-table">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th>{t.colNum}</th>
                  <th>{t.colType}</th>
                  <th>{t.colClient}</th>
                  <th>{t.colTotal}</th>
                  <th>{t.colAdvance}</th>
                  <th>{t.colRemaining}</th>
                  <th>{t.colStatus}</th>
                  <th>{t.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        textAlign: "center",
                        padding: "28px",
                        color: "#64748b",
                      }}
                    >
                      {t.noResults}
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => {
                    const remaining = Math.max(0, doc.total - doc.advancePaid);
                    return (
                      <tr key={doc.id}>
                        <td style={{ fontFamily: "monospace", fontWeight: 700, whiteSpace: "nowrap" }}>
                          {doc.docNumber}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background:
                                doc.docType === "facture" ? "#dbeafe" : "#fef3c7",
                              color:
                                doc.docType === "facture" ? "#1e40af" : "#92400e",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {doc.docType === "facture"
                              ? t.typeFacture
                              : t.typeDevis}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{doc.clientName}</div>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>
                            {doc.clientPhone}
                          </div>
                        </td>
                        <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                          {formatMoney(doc.total)}
                        </td>
                        <td style={{ color: "#059669", fontWeight: 600, whiteSpace: "nowrap" }}>
                          {formatMoney(doc.advancePaid)}
                        </td>
                        <td style={{ color: "#d97706", fontWeight: 600, whiteSpace: "nowrap" }}>
                          {formatMoney(remaining)}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background:
                                doc.status === "paid" ? "#d1fae5" : "#f1f5f9",
                              color:
                                doc.status === "paid" ? "#065f46" : "#334155",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {doc.status === "paid"
                              ? t.statusPaid
                              : doc.status === "partial"
                              ? t.statusPartial
                              : doc.status === "accepted"
                              ? t.statusAccepted
                              : t.statusPending}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "4px",
                              alignItems: "center",
                              maxWidth: "240px",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="btn-secondary"
                              style={{ padding: "5px 8px", fontSize: "11px" }}
                            >
                              {t.printBtn}
                            </button>

                            {remaining > 0 && (
                              <button
                                type="button"
                                onClick={() => handleOpenPaymentModal(doc)}
                                className="btn-secondary"
                                style={{ padding: "5px 8px", fontSize: "11px" }}
                              >
                                {t.addPayment}
                              </button>
                            )}

                            {doc.docType === "devis" && (
                              <button
                                type="button"
                                onClick={() => handleConvertToInvoice(doc.id)}
                                className="btn-dark"
                                style={{ padding: "5px 8px", fontSize: "11px" }}
                              >
                                {t.convertToInvoice}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleShareWhatsApp(doc)}
                              className="btn-secondary"
                              style={{
                                padding: "5px 8px",
                                fontSize: "11px",
                                color: "#15803d",
                              }}
                            >
                              {t.whatsappBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(doc)}
                              className="btn-secondary"
                              style={{ padding: "5px 8px", fontSize: "11px" }}
                            >
                              {t.editBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteDoc(doc)}
                              className="btn-secondary"
                              style={{
                                padding: "5px 8px",
                                fontSize: "11px",
                                color: "#dc2626",
                              }}
                            >
                              {t.deleteBtn}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
                            className="btn-secondary"
                            style={{
                              padding: "5px 8px",
                              fontSize: "11px",
                              color: "#dc2626",
                            }}
                          >
                            {t.deleteBtn}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      </main>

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
                    setWorkshop((prev) => ({ ...prev, name: e.target.value }))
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
                    setWorkshop((prev) => ({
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
                      setWorkshop((prev) => ({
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
                      setWorkshop((prev) => ({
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
                      setWorkshop((prev) => ({ ...prev, rc: e.target.value }))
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
                      setWorkshop((prev) => ({ ...prev, nif: e.target.value }))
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
                      setWorkshop((prev) => ({ ...prev, ai: e.target.value }))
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

      {/* نافذة إنشاء أو تعديل عرض سعر / فاتورة */}
      {showModal && (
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
      )}

      {/* نافذة معاينة وطباعة / PDF */}
      {previewDoc && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 60,
            overflowY: "auto",
          }}
        >
          <div
            className="atelier-card print-sheet"
            style={{
              width: "100%",
              maxWidth: "680px",
              maxHeight: "92vh",
              overflowY: "auto",
            }}
          >
            <div
              className="no-print"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
                paddingBottom: "12px",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <strong style={{ fontSize: "15px" }}>{t.previewTitle}</strong>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-primary"
                >
                  {t.printNowBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="btn-secondary"
                >
                  {t.closePreviewBtn}
                </button>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "20px",
                paddingBottom: "14px",
                borderBottom: "2px solid #0f172a",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "20px" }}>
                  {activeWorkshopName}
                </h2>
                <div
                  style={{
                    fontSize: "13px",
                    color: "#475569",
                    marginTop: "2px",
                  }}
                >
                  {activeWorkshopSub}
                </div>
                {(workshop.address || workshop.phone) && (
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#64748b",
                      marginTop: "4px",
                    }}
                  >
                    {[workshop.address, workshop.phone]
                      .filter(Boolean)
                      .join(" • ")}
                  </div>
                )}
                {(workshop.rc || workshop.nif || workshop.ai) && (
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#64748b",
                      marginTop: "4px",
                      fontFamily: "monospace",
                    }}
                  >
                    {[
                      workshop.rc ? `RC: ${workshop.rc}` : "",
                      workshop.nif ? `NIF: ${workshop.nif}` : "",
                      workshop.ai ? `AI: ${workshop.ai}` : "",
                    ]
                      .filter(Boolean)
                      .join(" | ")}
                  </div>
                )}
              </div>

              <div style={{ textAlign: isRtl ? "left" : "right" }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    fontSize: "16px",
                  }}
                >
                  {previewDoc.docNumber}
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    color: "#475569",
                    fontWeight: 600,
                  }}
                >
                  {previewDoc.docType === "facture"
                    ? t.typeFacture
                    : t.typeDevis}
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                padding: "12px 14px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "10px",
                marginBottom: "18px",
                fontSize: "13px",
              }}
            >
              <div>
                <strong>{t.colClient}:</strong> {previewDoc.clientName}
              </div>
              <div>
                <strong>{t.clientPhoneLabel}:</strong> {previewDoc.clientPhone}
              </div>
              <div>
                <strong>{t.issueDateLabel}:</strong> {previewDoc.date}
              </div>
              {previewDoc.validUntil && (
                <div>
                  <strong>{t.expiryDateLabel}:</strong> {previewDoc.validUntil}
                </div>
              )}
            </div>

            <table className="atelier-table" style={{ marginBottom: "18px" }}>
              <thead>
                <tr>
                  <th>{t.itemColDesc}</th>
                  <th>{t.itemColQty}</th>
                  <th>{t.itemColUnit}</th>
                  <th>{t.itemColSub}</th>
                </tr>
              </thead>
              <tbody>
                {(previewDoc.items && previewDoc.items.length > 0
                  ? previewDoc.items
                  : [
                      {
                        id: "1",
                        description: t.defaultWorkItem,
                        qty: 1,
                        unitPrice: previewDoc.total,
                      },
                    ]
                ).map((item) => (
                  <tr key={item.id}>
                    <td>{item.description}</td>
                    <td>{item.qty}</td>
                    <td>{formatMoney(item.unitPrice)}</td>
                    <td style={{ fontWeight: 700 }}>
                      {formatMoney(item.qty * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {previewDoc.notesText && (
              <div
                style={{
                  background: "#f8fafc",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                  color: "#334155",
                  marginBottom: "16px",
                }}
              >
                <strong>{t.notesLabel}:</strong> {previewDoc.notesText}
              </div>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                maxWidth: "320px",
                marginInlineStart: "auto",
                fontSize: "14px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{t.colTotal}:</span>
                <strong>{formatMoney(previewDoc.total)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#059669",
                }}
              >
                <span>{t.colAdvance}:</span>
                <strong>{formatMoney(previewDoc.advancePaid)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#d97706",
                  paddingTop: "8px",
                  borderTop: "1px solid #e2e8f0",
                  fontSize: "15px",
                }}
              >
                <span>{t.colRemaining}:</span>
                <strong>
                  {formatMoney(
                    Math.max(0, previewDoc.total - previewDoc.advancePaid)
                  )}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}