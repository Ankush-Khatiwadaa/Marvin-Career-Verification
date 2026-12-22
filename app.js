const form = document.querySelector("#verification-form");
const list = document.querySelector("#verification-list");
const emptyState = document.querySelector("#empty-state");
const statusFilter = document.querySelector("#status-filter");
const announcement = document.querySelector("#announcement");
const records = [];
let nextId = 1;

const statusLabels = {
  queued: "Queued",
  calling: "Simulating call",
  completed: "Demo complete",
};

function makeCell(className, content) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  if (typeof content === "string") cell.textContent = content;
  else if (content) cell.append(content);
  return cell;
}

function render() {
  const selectedStatus = statusFilter.value;
  const visibleRecords = records.filter(
    (record) => selectedStatus === "all" || record.status === selectedStatus,
  );

  list.replaceChildren();
  for (const record of visibleRecords) {
    const row = document.createElement("tr");
    const candidateCell = document.createElement("td");
    const candidate = document.createElement("span");
    candidate.className = "candidate-name";
    candidate.textContent = record.candidate;
    const employer = document.createElement("span");
    employer.className = "candidate-employer";
    employer.textContent = record.employer;
    candidateCell.append(candidate, employer);

    const contactCell = document.createElement("td");
    const contact = document.createElement("span");
    contact.className = "contact-name";
    contact.textContent = record.contact;
    contactCell.append(contact);

    const phoneCell = makeCell("phone-cell", record.phone);
    const statusCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status-badge ${record.status}`;
    badge.textContent = statusLabels[record.status];
    statusCell.append(badge);

    const actionCell = document.createElement("td");
    const action = document.createElement("button");
    action.className = "action-button";
    action.type = "button";
    action.textContent = record.status === "queued" ? "Run call demo" : "Demo only";
    action.disabled = record.status !== "queued";
    action.setAttribute("aria-label", `Run call demo for ${record.candidate}`);
    if (record.status === "queued") {
      action.addEventListener("click", () => runCallDemo(record.id));
    }
    actionCell.append(action);

    row.append(candidateCell, contactCell, phoneCell, statusCell, actionCell);
    list.append(row);
  }

  emptyState.hidden = visibleRecords.length > 0;
  document.querySelector("#empty-title").textContent =
    records.length === 0 ? "No verifications yet" : "No matching verifications";
  document.querySelector("#empty-copy").textContent =
    records.length === 0
      ? "Add an employer contact to start building your queue."
      : "Try a different status filter to see your verifications.";
  document.querySelector("#total-count").textContent = records.length;
  document.querySelector("#queued-count").textContent =
    records.filter((record) => record.status === "queued").length;
  document.querySelector("#completed-count").textContent =
    records.filter((record) => record.status === "completed").length;
}

function runCallDemo(id) {
  const record = records.find((item) => item.id === id);
  if (!record || record.status !== "queued") return;

  record.status = "calling";
  render();
  announcement.textContent = `Call simulation started for ${record.candidate}. No real call was placed.`;

  window.setTimeout(() => {
    record.status = "completed";
    render();
    announcement.textContent = `Call simulation complete for ${record.candidate}. No real call was placed.`;
  }, 1800);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  records.unshift({
    id: nextId++,
    candidate: values.get("candidate").trim(),
    employer: values.get("employer").trim(),
    contact: values.get("contact").trim(),
    phone: values.get("phone").trim(),
    status: "queued",
  });
  form.reset();
  statusFilter.value = "all";
  render();
  announcement.textContent = "Verification added to the queue.";
});

statusFilter.addEventListener("change", render);
render();
