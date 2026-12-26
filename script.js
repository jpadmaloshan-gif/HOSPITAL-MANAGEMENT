function loginUser(event) {
  event.preventDefault();
  const role = document.getElementById("role").value;
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    alert("Enter username and password.");
    return;
  }

  const user = { role, username };
  localStorage.setItem("hmsUser", JSON.stringify(user));
  window.location.href = "index.html";
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("hmsUser") || "null");
}

function requireLogin() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
  } else {
    const roleSpan = document.getElementById("currentRole");
    const userSpan = document.getElementById("currentUser");
    if (roleSpan) roleSpan.textContent = user.role;
    if (userSpan) userSpan.textContent = user.username;
  }
}

function logoutUser() {
  localStorage.removeItem("hmsUser");
  window.location.href = "login.html";
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function addPatient() {
  const name = document.getElementById("name").value.trim();
  const age = document.getElementById("age").value.trim();
  const gender = document.getElementById("gender").value;
  const contact = document.getElementById("contact").value.trim();

  if (!name || !age || !gender || !contact) {
    alert("Please fill all fields");
    return;
  }

  const patients = getData("patients");
  patients.push({ id: Date.now(), name, age, gender, contact });
  saveData("patients", patients);

  alert("Patient added successfully");
  document.getElementById("patientForm").reset();
  displayPatients();
  updateDashboard();
}

function displayPatients(filterText = "") {
  const table = document.getElementById("patientsTable");
  if (!table) return;

  const patients = getData("patients");
  const filter = filterText.toLowerCase();

  table.innerHTML = `
    <tr>
      <th>ID</th><th>Name</th><th>Age</th><th>Gender</th><th>Contact</th><th>Action</th>
    </tr>`;

  patients
    .filter(
      (p) =>
        p.name.toLowerCase().includes(filter) ||
        p.contact.toLowerCase().includes(filter) ||
        String(p.id).includes(filter)
    )
    .forEach((p) => {
      const row = table.insertRow();
      row.innerHTML = `
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.age}</td>
        <td>${p.gender}</td>
        <td>${p.contact}</td>
        <td><button class="btn-danger" onclick="deletePatient(${p.id})">Delete</button></td>
      `;
    });
}

function deletePatient(id) {
  if (
    !confirm(
      "Delete this patient? (Appointments and bills linked will not be auto-deleted.)"
    )
  )
    return;
  let patients = getData("patients");
  patients = patients.filter((p) => p.id !== id);
  saveData("patients", patients);
  displayPatients();
  updateDashboard();
}

function searchPatients() {
  const text = document.getElementById("patientSearch").value;
  displayPatients(text);
}

function loadPatientsDropdown(dropdownId) {
  const patients = getData("patients");
  const select = document.getElementById(dropdownId);
  if (!select) return;

  select.innerHTML = `<option value="">Select Patient</option>`;
  patients.forEach((p) => {
    const option = document.createElement("option");
    option.value = p.id;
    option.textContent = `${p.name} (ID: ${p.id})`;
    select.appendChild(option);
  });
}

function addAppointment() {
  const patientId = document.getElementById("patientId").value;
  const doctor = document.getElementById("doctor").value;
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;

  if (!patientId || !doctor || !date || !time) {
    alert("Please fill all fields");
    return;
  }

  const appointments = getData("appointments");
  appointments.push({
    id: Date.now(),
    patientId: Number(patientId),
    doctor,
    date,
    time,
  });
  saveData("appointments", appointments);

  alert("Appointment added successfully");
  document.getElementById("appointmentForm").reset();
  displayAppointments();
  updateDashboard();
}

function displayAppointments(filterText = "") {
  const table = document.getElementById("appointmentsTable");
  if (!table) return;

  const appointments = getData("appointments");
  const patients = getData("patients");
  const filter = filterText.toLowerCase();

  table.innerHTML = `
    <tr>
      <th>ID</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Action</th>
    </tr>`;

  appointments
    .filter((a) => {
      const patient = patients.find((p) => p.id === a.patientId);
      const patientName = patient ? patient.name.toLowerCase() : "";
      return (
        String(a.id).includes(filter) ||
        (patient && patientName.includes(filter)) ||
        a.doctor.toLowerCase().includes(filter)
      );
    })
    .forEach((a) => {
      const patient = patients.find((p) => p.id === a.patientId);
      const patientName = patient ? patient.name : "Unknown";

      const row = table.insertRow();
      row.innerHTML = `
        <td>${a.id}</td>
        <td>${patientName}</td>
        <td>${a.doctor}</td>
        <td>${a.date}</td>
        <td>${a.time}</td>
        <td><button class="btn-danger" onclick="deleteAppointment(${a.id})">Delete</button></td>
      `;
    });
}

function deleteAppointment(id) {
  if (!confirm("Delete this appointment?")) return;
  let appointments = getData("appointments");
  appointments = appointments.filter((a) => a.id !== id);
  saveData("appointments", appointments);
  displayAppointments();
  updateDashboard();
}

function searchAppointments() {
  const text = document.getElementById("appointmentSearch").value;
  displayAppointments(text);
}


function addBill() {
  const patientId = document.getElementById("billPatientId").value;
  const services = document.getElementById("services").value;
  const notes = document.getElementById("serviceNotes").value.trim();
  const amount = document.getElementById("amount").value.trim();

  if (!patientId || !services || !amount) {
    alert("Please fill patient, service, and amount");
    return;
  }

  const bills = getData("bills");
  bills.push({
    id: Date.now(),
    patientId: Number(patientId),
    services,
    notes,
    amount: Number(amount),
  });
  saveData("bills", bills);

  alert("Bill added successfully");
  document.getElementById("billForm").reset();
  displayBills();
  updateDashboard();
}

function displayBills(filterText = "") {
  const table = document.getElementById("billsTable");
  if (!table) return;

  const bills = getData("bills");
  const patients = getData("patients");
  const filter = filterText.toLowerCase();

  table.innerHTML = `
    <tr>
      <th>ID</th><th>Patient</th><th>Service</th><th>Amount</th><th>Action</th>
    </tr>`;

  bills
    .filter((b) => {
      const patient = patients.find((p) => p.id === b.patientId);
      const patientName = patient ? patient.name.toLowerCase() : "";
      return (
        String(b.id).includes(filter) ||
        (patient && patientName.includes(filter)) ||
        b.services.toLowerCase().includes(filter)
      );
    })
    .forEach((b) => {
      const patient = patients.find((p) => p.id === b.patientId);
      const patientName = patient ? patient.name : "Unknown";

      const row = table.insertRow();
      row.innerHTML = `
        <td>${b.id}</td>
        <td>${patientName}</td>
        <td>${b.services}</td>
        <td>${b.amount}</td>
        <td>
          <button class="btn-secondary" onclick="printBill(${b.id})">Print</button>
          <button class="btn-danger" onclick="deleteBill(${b.id})">Delete</button>
        </td>
      `;
    });
}

function deleteBill(id) {
  if (!confirm("Delete this bill?")) return;
  let bills = getData("bills");
  bills = bills.filter((b) => b.id !== id);
  saveData("bills", bills);
  displayBills();
  updateDashboard();
}

function searchBills() {
  const text = document.getElementById("billSearch").value;
  displayBills(text);
}

function printBill(id) {
  const bills = getData("bills");
  const patients = getData("patients");
  const bill = bills.find((b) => b.id === id);
  if (!bill) {
    alert("Bill not found");
    return;
  }
  const patient = patients.find((p) => p.id === bill.patientId);

  const newWindow = window.open("", "_blank");
  newWindow.document.write(`
    <html>
    <head>
      <title>Bill #${bill.id}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h2, h4 { margin: 0; }
        .line { margin-top: 8px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        td, th { border: 1px solid #333; padding: 8px; }
      </style>
    </head>
    <body class="print-bill-page">
      <h2>CityCare Multispeciality Hospital</h2>
      <h4>Billing Receipt</h4>
      <div class="line">Bill ID: <strong>${bill.id}</strong></div>
      <div class="line">Patient: <strong>${patient ? patient.name : "Unknown"}</strong></div>
      <div class="line">Contact: <strong>${patient ? patient.contact : "N/A"}</strong></div>
      <hr style="margin: 15px 0;">
      <table>
        <tr><th>Service</th><th>Notes</th><th>Amount</th></tr>
        <tr><td>${bill.services}</td><td>${bill.notes || "-"}</td><td>${bill.amount}</td></tr>
      </table>
      <p style="margin-top:20px;">Thank you for choosing CityCare. Wishing you good health.</p>
      <script>
        window.print();
      </script>
    </body>
    </html>
  `);
  newWindow.document.close();
}

function updateDashboard() {
  const patients = getData("patients");
  const appointments = getData("appointments");
  const bills = getData("bills");

  const totalAmount = bills.reduce(
    (sum, b) => sum + Number(b.amount || 0),
    0
  );

  const pCount = document.getElementById("dashPatients");
  const aCount = document.getElementById("dashAppointments");
  const bCount = document.getElementById("dashBills");
  const tAmt = document.getElementById("dashAmount");

  if (pCount) pCount.textContent = patients.length;
  if (aCount) aCount.textContent = appointments.length;
  if (bCount) bCount.textContent = bills.length;
  if (tAmt) tAmt.textContent = totalAmount.toFixed(2);
}

function initDashboard() {
  requireLogin();
  updateDashboard();
}
