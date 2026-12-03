// Labels and number formatting shared by portal pages and components (no server imports)
export const ORDER_STATUS = {
  pending: { label: "অপেক্ষমাণ", tone: "amber" },
  confirmed: { label: "কনফার্ম", tone: "blue" },
  in_progress: { label: "কাজ চলছে", tone: "violet" },
  delivered: { label: "ডেলিভারড", tone: "green" },
  cancelled: { label: "বাতিল", tone: "slate" },
};

export const TICKET_STATUS = {
  open: { label: "উত্তরের অপেক্ষায়", tone: "amber" },
  answered: { label: "উত্তর দেওয়া হয়েছে", tone: "green" },
  closed: { label: "বন্ধ", tone: "slate" },
};

export const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
export const taka = (n) => `৳${bn(Number(n || 0).toLocaleString("en-IN"))}`;
export const bnDate = (d) =>
  new Date(d).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
