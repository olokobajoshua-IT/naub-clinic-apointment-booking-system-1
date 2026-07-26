/* =========================================================================
   BOOK APPOINTMENT PAGE LOGIC
   Depends on the shared data/helpers defined in js/app.js
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("booking-form");
  const departmentSelect = document.getElementById("department");
  const doctorSelect = document.getElementById("doctor");
  const dateInput = document.getElementById("date");
  const timeSelect = document.getElementById("time");
  const alertBox = document.getElementById("form-alert");
  const confirmationPanel = document.getElementById("confirmation-panel");
  const confirmationRef = document.getElementById("confirmation-ref");

  /* Prevent booking a date in the past */
  dateInput.min = new Date().toISOString().split("T")[0];

  /* Populate the time dropdown from the shared TIME_SLOTS list */
  TIME_SLOTS.forEach(slot => {
    const opt = document.createElement("option");
    opt.value = slot;
    opt.textContent = slot;
    timeSelect.appendChild(opt);
  });

  /* Dependent dropdown: choosing a department fills the doctor list */
  departmentSelect.addEventListener("change", () => {
    const dept = DEPARTMENTS[departmentSelect.value];
    doctorSelect.innerHTML = "";

    if (!dept) {
      doctorSelect.disabled = true;
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Select a department first";
      doctorSelect.appendChild(opt);
      return;
    }

    doctorSelect.disabled = false;
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a doctor";
    doctorSelect.appendChild(placeholder);

    dept.doctors.forEach(name => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      doctorSelect.appendChild(opt);
    });
  });

  /* ------------------------------ Validation ------------------------------ */

  function setFieldValid(fieldId) {
    const field = document.getElementById(fieldId);
    if (field) field.classList.remove("invalid");
  }

  function setFieldInvalid(fieldId) {
    const field = document.getElementById(fieldId);
    if (field) field.classList.add("invalid");
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validateForm(data) {
    let valid = true;

    const requiredChecks = [
      ["field-full-name", data.fullName.trim() !== ""],
      ["field-phone", data.phone.trim() !== ""],
      ["field-department", data.department !== ""],
      ["field-doctor", data.doctor !== ""],
      ["field-date", data.date !== ""],
      ["field-time", data.time !== ""]
    ];

    requiredChecks.forEach(([fieldId, ok]) => {
      ok ? setFieldValid(fieldId) : setFieldInvalid(fieldId);
      if (!ok) valid = false;
    });

    if (data.email.trim() !== "" && !isValidEmail(data.email)) {
      setFieldInvalid("field-email");
      valid = false;
    } else {
      setFieldValid("field-email");
    }

    const consentError = document.getElementById("field-consent-error");
    if (!data.consent) {
      consentError.style.display = "block";
      valid = false;
    } else {
      consentError.style.display = "none";
    }

    return valid;
  }

  function showAlert(message, type) {
    alertBox.textContent = message;
    alertBox.className = `alert show alert-${type}`;
  }

  /* -------------------------------- Submit -------------------------------- */

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = {
      fullName: document.getElementById("full-name").value,
      matric: document.getElementById("matric").value,
      phone: document.getElementById("phone").value,
      email: document.getElementById("email").value,
      department: departmentSelect.value,
      doctor: doctorSelect.value,
      date: dateInput.value,
      time: timeSelect.value,
      notes: document.getElementById("notes").value,
      consent: document.getElementById("consent").checked
    };

    if (!validateForm(data)) {
      showAlert("Please fix the highlighted fields before submitting.", "error");
      return;
    }

    const appointment = {
      id: generateReference(),
      fullName: data.fullName.trim(),
      matric: data.matric.trim(),
      phone: data.phone.trim(),
      email: data.email.trim(),
      department: DEPARTMENTS[data.department].label,
      doctor: data.doctor,
      date: data.date,
      time: data.time,
      notes: data.notes.trim(),
      status: "Booked",
      createdAt: new Date().toISOString()
    };

    addAppointment(appointment);

    form.reset();
    doctorSelect.disabled = true;
    doctorSelect.innerHTML = '<option value="">Select a department first</option>';

    showAlert("Your appointment has been booked. See your reference below.", "success");
    confirmationRef.textContent = appointment.id;
    confirmationPanel.style.display = "block";
    confirmationPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});
