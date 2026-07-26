/* =========================================================================
   NAUB CLINIC — APPOINTMENT BOOKING SYSTEM
   Shared data + storage helpers (used by book-appointment.html and
   my-appointments.html)
   ========================================================================= */

const STORAGE_KEY = "naub_clinic_appointments";
const STAFF_CODE = "naub-staff"; // demo-only "access code" — NOT real authentication

/* Departments and the doctors available in each — powers the dependent
   department -> doctor dropdown on the booking form. */
const DEPARTMENTS = {
  general:       { label: "General Medicine",              doctors: ["Dr. Efe Aliu", "Dr. Ngozi Umeh"] },
  dental:        { label: "Dental Care",                    doctors: ["Dr. Ibrahim Musa"] },
  "mental-health": { label: "Mental Health & Counselling",  doctors: ["Counsellor Grace Danjuma"] },
  physio:        { label: "Physiotherapy",                  doctors: ["Dr. Samuel Terna"] },
  pharmacy:      { label: "Pharmacy Consultation",          doctors: ["Pharm. Blessing Eze"] }
};

const TIME_SLOTS = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"
];

/* ---------------------------- Storage helpers ---------------------------- */

function loadAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Could not read appointments from storage:", err);
    return [];
  }
}

function saveAppointments(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch (err) {
    console.error("Could not save appointments to storage:", err);
    return false;
  }
}

function addAppointment(appointment) {
  const list = loadAppointments();
  list.push(appointment);
  saveAppointments(list);
  return appointment;
}

function updateAppointmentStatus(id, status) {
  const list = loadAppointments();
  const next = list.map(a => (a.id === id ? { ...a, status } : a));
  saveAppointments(next);
}

function deleteAppointment(id) {
  const list = loadAppointments();
  const next = list.filter(a => a.id !== id);
  saveAppointments(next);
}

/* ------------------------------ Utilities -------------------------------- */

function generateReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `NAUB-${stamp}-${rand}`;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function badgeClass(status) {
  if (status === "Completed") return "badge-completed";
  if (status === "Cancelled") return "badge-cancelled";
  return "badge-booked";
}
