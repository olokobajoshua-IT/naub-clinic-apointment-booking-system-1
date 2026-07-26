/* =========================================================================
   MY APPOINTMENTS PAGE LOGIC
   Depends on the shared data/helpers defined in js/app.js
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* ------------------------------- Tab switching --------------------------- */
  const tabButtons = {
    patient: document.getElementById("tab-btn-patient"),
    staff: document.getElementById("tab-btn-staff")
  };
  const tabPanels = {
    patient: document.getElementById("tab-patient"),
    staff: document.getElementById("tab-staff")
  };

  function activateTab(name) {
    Object.keys(tabButtons).forEach(key => {
      const isActive = key === name;
      tabButtons[key].setAttribute("aria-selected", String(isActive));
      tabPanels[key].classList.toggle("active", isActive);
    });
  }

  tabButtons.patient.addEventListener("click", () => activateTab("patient"));
  tabButtons.staff.addEventListener("click", () => activateTab("staff"));

  /* ------------------------------ Patient lookup ---------------------------- */
  const lookupForm = document.getElementById("lookup-form");
  const patientAlert = document.getElementById("patient-alert");
  const patientResults = document.getElementById("patient-results");

  function renderAppointmentCard(appt) {
    const canCancel = appt.status === "Booked";
    return `
      <div class="appointment-card" data-id="${escapeHtml(appt.id)}">
        <div class="row-top">
          <span class="ref">${escapeHtml(appt.id)}</span>
          <span class="badge ${badgeClass(appt.status)}">${escapeHtml(appt.status)}</span>
        </div>
        <h3 style="margin:0;">${escapeHtml(appt.department)} with ${escapeHtml(appt.doctor)}</h3>
        <p style="margin:0;">${escapeHtml(formatDate(appt.date))} at ${escapeHtml(appt.time)}</p>
        <p style="margin:0; color: var(--color-ink-soft); font-size:0.9rem;">
          Booked for ${escapeHtml(appt.fullName)}
        </p>
        <div class="actions">
          ${canCancel
            ? `<button class="btn btn-small btn-danger" data-action="cancel" data-id="${escapeHtml(appt.id)}">Cancel appointment</button>`
            : ""}
        </div>
      </div>`;
  }

  function runPatientLookup() {
    const phone = document.getElementById("lookup-phone").value.trim();
    const email = document.getElementById("lookup-email").value.trim().toLowerCase();

    if (!phone && !email) {
      patientAlert.textContent = "Enter the phone number or email you used when booking.";
      patientAlert.className = "alert show alert-error";
      patientResults.innerHTML = "";
      return;
    }

    const all = loadAppointments();
    const matches = all.filter(a =>
      (phone && a.phone.replace(/\s+/g, "") === phone.replace(/\s+/g, "")) ||
      (email && a.email.toLowerCase() === email)
    );

    if (matches.length === 0) {
      patientAlert.textContent = "No appointments found for those details.";
      patientAlert.className = "alert show alert-error";
      patientResults.innerHTML = "";
      return;
    }

    patientAlert.textContent = `Found ${matches.length} appointment(s).`;
    patientAlert.className = "alert show alert-success";

    patientResults.innerHTML = matches
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .map(renderAppointmentCard)
      .join("");
  }

  lookupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runPatientLookup();
  });

  patientResults.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action='cancel']");
    if (!btn) return;
    const confirmed = window.confirm("Cancel this appointment? This cannot be undone.");
    if (!confirmed) return;
    updateAppointmentStatus(btn.dataset.id, "Cancelled");
    runPatientLookup();
  });

  /* -------------------------------- Staff sign-in --------------------------- */
  const staffLoginPanel = document.getElementById("staff-login");
  const staffDashboard = document.getElementById("staff-dashboard");
  const staffCodeInput = document.getElementById("staff-code");
  const staffLoginBtn = document.getElementById("staff-login-btn");

  staffLoginBtn.addEventListener("click", () => {
    const field = document.getElementById("field-staff-code");
    if (staffCodeInput.value.trim() === STAFF_CODE) {
      field.classList.remove("invalid");
      staffLoginPanel.style.display = "none";
      staffDashboard.style.display = "block";
      renderStaffTable();
    } else {
      field.classList.add("invalid");
    }
  });

  /* -------------------------------- Staff dashboard -------------------------- */
  const staffTableBody = document.getElementById("staff-table-body");
  const staffEmpty = document.getElementById("staff-empty");
  const filterDepartment = document.getElementById("filter-department");
  const filterStatus = document.getElementById("filter-status");

  function renderStaffTable() {
    const deptFilter = filterDepartment.value;
    const statusFilter = filterStatus.value;

    const all = loadAppointments()
      .filter(a => !deptFilter || a.department === deptFilter)
      .filter(a => !statusFilter || a.status === statusFilter)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    if (all.length === 0) {
      staffTableBody.innerHTML = "";
      staffEmpty.style.display = "block";
      return;
    }
    staffEmpty.style.display = "none";

    staffTableBody.innerHTML = all.map(appt => `
      <tr data-id="${escapeHtml(appt.id)}">
        <td>${escapeHtml(appt.id)}</td>
        <td>${escapeHtml(appt.fullName)}</td>
        <td>${escapeHtml(appt.department)}</td>
        <td>${escapeHtml(appt.doctor)}</td>
        <td>${escapeHtml(formatDate(appt.date))}, ${escapeHtml(appt.time)}</td>
        <td><span class="badge ${badgeClass(appt.status)}">${escapeHtml(appt.status)}</span></td>
        <td>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            ${appt.status === "Booked" ? `<button class="btn btn-small btn-secondary" data-action="complete" data-id="${escapeHtml(appt.id)}">Mark completed</button>` : ""}
            ${appt.status !== "Cancelled" ? `<button class="btn btn-small btn-danger" data-action="cancel" data-id="${escapeHtml(appt.id)}">Cancel</button>` : ""}
            <button class="btn btn-small btn-secondary" data-action="delete" data-id="${escapeHtml(appt.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  filterDepartment.addEventListener("change", renderStaffTable);
  filterStatus.addEventListener("change", renderStaffTable);

  staffTableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === "complete") {
      updateAppointmentStatus(id, "Completed");
    } else if (action === "cancel") {
      const confirmed = window.confirm("Cancel this appointment?");
      if (!confirmed) return;
      updateAppointmentStatus(id, "Cancelled");
    } else if (action === "delete") {
      const confirmed = window.confirm("Permanently delete this appointment record?");
      if (!confirmed) return;
      deleteAppointment(id);
    }
    renderStaffTable();
  });
});
