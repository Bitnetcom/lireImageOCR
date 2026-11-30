const STORAGE_KEY = "training_tracker_items_v1";

const form = document.getElementById("training-form");
const formTitle = document.getElementById("form-title");
const editingIdInput = document.getElementById("editing-id");
const nameInput = document.getElementById("name");
const dateInput = document.getElementById("date");
const statusInput = document.getElementById("status");
const linkInput = document.getElementById("link");
const descriptionInput = document.getElementById("description");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const trainingList = document.getElementById("training-list");
const emptyState = document.getElementById("empty-state");

const statTotal = document.getElementById("stat-total");
const statInscrit = document.getElementById("stat-inscrit");
const statEnCours = document.getElementById("stat-en-cours");
const statFini = document.getElementById("stat-fini");

let trainings = loadTrainings();
let currentFilter = "all";
let searchQuery = "";

function loadTrainings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTrainings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trainings));
}

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return String(Date.now()) + "-" + Math.random().toString(16).slice(2);
}

function formatDate(dateStr) {
  if (!dateStr) return "Date non définie";
  const date = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function updateStats() {
  statTotal.textContent = trainings.length;
  statInscrit.textContent = trainings.filter((t) => t.status === "inscrit").length;
  statEnCours.textContent = trainings.filter((t) => t.status === "en_cours").length;
  statFini.textContent = trainings.filter((t) => t.status === "fini").length;
}

function resetForm() {
  form.reset();
  editingIdInput.value = "";
  formTitle.textContent = "Ajouter un training";
  submitBtn.textContent = "Ajouter";
  cancelEditBtn.classList.add("hidden");
}

function startEdit(id) {
  const item = trainings.find((t) => t.id === id);
  if (!item) return;
  editingIdInput.value = item.id;
  nameInput.value = item.name;
  dateInput.value = item.date || "";
  statusInput.value = item.status;
  linkInput.value = item.link || "";
  descriptionInput.value = item.description || "";
  formTitle.textContent = "Modifier le training";
  submitBtn.textContent = "Enregistrer";
  cancelEditBtn.classList.remove("hidden");
  nameInput.focus();
}

function updateStatus(id, newStatus) {
  const item = trainings.find((t) => t.id === id);
  if (!item) return;
  item.status = newStatus;
  saveTrainings();
  render();
}

function deleteTraining(id) {
  trainings = trainings.filter((t) => t.id !== id);
  if (editingIdInput.value === id) {
    resetForm();
  }
  saveTrainings();
  render();
}

function render() {
  updateStats();

  const filtered = trainings.filter((t) => {
    const matchesFilter = currentFilter === "all" || t.status === currentFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      t.name.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  trainingList.innerHTML = "";
  emptyState.classList.toggle("hidden", filtered.length > 0);

  filtered.forEach((item) => {
    const li = document.createElement("li");
    li.className = "training-item";

    const info = document.createElement("div");
    info.className = "training-info";

    const nameEl = document.createElement("div");
    nameEl.className = "training-name";
    nameEl.textContent = item.name;

    const meta = document.createElement("div");
    meta.className = "training-meta";

    const dateEl = document.createElement("span");
    dateEl.textContent = "📅 " + formatDate(item.date);
    meta.appendChild(dateEl);

    if (item.link) {
      const linkEl = document.createElement("a");
      linkEl.className = "training-link";
      linkEl.href = item.link;
      linkEl.target = "_blank";
      linkEl.rel = "noopener noreferrer";
      linkEl.textContent = "Ouvrir le lien ↗";
      meta.appendChild(linkEl);
    }

    info.appendChild(nameEl);
    if (item.description) {
      const descEl = document.createElement("p");
      descEl.className = "training-description";
      descEl.textContent = item.description;
      info.appendChild(descEl);
    }
    info.appendChild(meta);

    const controls = document.createElement("div");
    controls.className = "training-controls";

    const statusSelect = document.createElement("select");
    statusSelect.className = `status-select status-${item.status}`;
    statusSelect.setAttribute("aria-label", `Statut de ${item.name}`);

    [
      { value: "inscrit", label: "Inscrit" },
      { value: "en_cours", label: "En cours" },
      { value: "fini", label: "Fini" },
    ].forEach((opt) => {
      const option = document.createElement("option");
      option.value = opt.value;
      option.textContent = opt.label;
      if (item.status === opt.value) option.selected = true;
      statusSelect.appendChild(option);
    });

    statusSelect.addEventListener("change", (e) => {
      updateStatus(item.id, e.target.value);
    });

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-icon";
    editBtn.textContent = "Modifier";
    editBtn.addEventListener("click", () => startEdit(item.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-icon btn-danger";
    deleteBtn.textContent = "Supprimer";
    deleteBtn.addEventListener("click", () => deleteTraining(item.id));

    controls.appendChild(statusSelect);
    controls.appendChild(editBtn);
    controls.appendChild(deleteBtn);

    li.appendChild(info);
    li.appendChild(controls);
    trainingList.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;

  const id = editingIdInput.value;
  const payload = {
    name,
    date: dateInput.value,
    status: statusInput.value,
    link: linkInput.value.trim(),
    description: descriptionInput.value.trim(),
  };

  if (id) {
    trainings = trainings.map((t) => (t.id === id ? { ...t, ...payload } : t));
  } else {
    trainings.unshift({ id: generateId(), ...payload });
  }

  saveTrainings();
  resetForm();
  render();
});

cancelEditBtn.addEventListener("click", resetForm);

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  render();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

render();
