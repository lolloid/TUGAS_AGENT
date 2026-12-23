"use strict";

const STORAGE_KEY = "workshopTaskTracker.v1";
const STATUS_LABELS = {
  menunggu: "Menunggu",
  dikerjakan: "Dikerjakan",
  selesai: "Selesai"
};
const FIELD_LIMITS = {
  customerName: 80,
  plateNumber: 20,
  vehicleType: 60,
  serviceType: 80,
  mechanicName: 60
};
const FIELD_LABELS = {
  customerName: "Nama pelanggan",
  plateNumber: "Nomor polisi kendaraan",
  vehicleType: "Jenis kendaraan",
  serviceType: "Jenis servis",
  serviceDate: "Tanggal servis",
  mechanicName: "Nama mekanik",
  status: "Status pekerjaan"
};

const elements = {
  addTaskButton: document.getElementById("addTaskButton"),
  summaryTotal: document.getElementById("summaryTotal"),
  summaryWaiting: document.getElementById("summaryWaiting"),
  summaryWorking: document.getElementById("summaryWorking"),
  summaryDone: document.getElementById("summaryDone"),
  resultInfo: document.getElementById("resultInfo"),
  searchInput: document.getElementById("searchInput"),
  dateFilter: document.getElementById("dateFilter"),
  resetFilterButton: document.getElementById("resetFilterButton"),
  taskTableBody: document.getElementById("taskTableBody"),
  taskModalOverlay: document.getElementById("taskModalOverlay"),
  taskModalTitle: document.getElementById("taskModalTitle"),
  taskModalDescription: document.getElementById("taskModalDescription"),
  closeTaskModalButton: document.getElementById("closeTaskModalButton"),
  taskForm: document.getElementById("taskForm"),
  cancelTaskButton: document.getElementById("cancelTaskButton"),
  saveTaskButton: document.getElementById("saveTaskButton"),
  confirmModalOverlay: document.getElementById("confirmModalOverlay"),
  confirmModalTitle: document.getElementById("confirmModalTitle"),
  confirmModalMessage: document.getElementById("confirmModalMessage"),
  closeConfirmButton: document.getElementById("closeConfirmButton"),
  cancelConfirmButton: document.getElementById("cancelConfirmButton"),
  acceptConfirmButton: document.getElementById("acceptConfirmButton"),
  toastRegion: document.getElementById("toastRegion"),
  fields: {
    customerName: document.getElementById("customerName"),
    plateNumber: document.getElementById("plateNumber"),
    vehicleType: document.getElementById("vehicleType"),
    serviceType: document.getElementById("serviceType"),
    serviceDate: document.getElementById("serviceDate"),
    mechanicName: document.getElementById("mechanicName"),
    status: document.getElementById("taskStatus")
  },
  errors: {
    customerName: document.getElementById("customerNameError"),
    plateNumber: document.getElementById("plateNumberError"),
    vehicleType: document.getElementById("vehicleTypeError"),
    serviceType: document.getElementById("serviceTypeError"),
    serviceDate: document.getElementById("serviceDateError"),
    mechanicName: document.getElementById("mechanicNameError"),
    status: document.getElementById("taskStatusError")
  }
};

let tasks = [];
let editingTaskId = null;
let initialFormSnapshot = "";
let taskModalReturnFocus = null;
let confirmReturnFocus = null;
let confirmAction = null;

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return "task-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function dateWithOffset(offsetDays) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return toDateInputValue(date);
}

function createSampleTasks() {
  return [
    {
      id: createId(),
      customerName: "Budi Pratama",
      plateNumber: "B 1234 ABC",
      vehicleType: "Toyota Avanza",
      serviceType: "Tune up dan ganti oli",
      serviceDate: dateWithOffset(0),
      mechanicName: "Joko",
      status: "dikerjakan"
    },
    {
      id: createId(),
      customerName: "Sari Wulandari",
      plateNumber: "D 5678 XYZ",
      vehicleType: "Honda Brio",
      serviceType: "Periksa rem",
      serviceDate: dateWithOffset(0),
      mechanicName: "Rudi",
      status: "menunggu"
    },
    {
      id: createId(),
      customerName: "Andi Saputra",
      plateNumber: "B 9012 KLM",
      vehicleType: "Suzuki Ertiga",
      serviceType: "Ganti aki",
      serviceDate: dateWithOffset(1),
      mechanicName: "Fajar",
      status: "menunggu"
    },
    {
      id: createId(),
      customerName: "Dewi Lestari",
      plateNumber: "F 3456 NOP",
      vehicleType: "Daihatsu Xenia",
      serviceType: "Servis AC",
      serviceDate: dateWithOffset(1),
      mechanicName: "Joko",
      status: "dikerjakan"
    },
    {
      id: createId(),
      customerName: "Rizky Ramadhan",
      plateNumber: "B 7788 QRS",
      vehicleType: "Toyota Innova",
      serviceType: "Ganti kampas rem",
      serviceDate: dateWithOffset(-1),
      mechanicName: "Rudi",
      status: "selesai"
    },
    {
      id: createId(),
      customerName: "Maya Putri",
      plateNumber: "D 2468 TUV",
      vehicleType: "Honda Jazz",
      serviceType: "Spooring dan balancing",
      serviceDate: dateWithOffset(-2),
      mechanicName: "Fajar",
      status: "selesai"
    }
  ];
}

function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split("-").map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function cleanText(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function validateTaskData(rawData) {
  const data = {
    customerName: cleanText(rawData.customerName),
    plateNumber: cleanText(rawData.plateNumber).toUpperCase(),
    vehicleType: cleanText(rawData.vehicleType),
    serviceType: cleanText(rawData.serviceType),
    serviceDate: cleanText(rawData.serviceDate),
    mechanicName: cleanText(rawData.mechanicName),
    status: cleanText(rawData.status)
  };
  const errors = {};

  Object.keys(FIELD_LIMITS).forEach(function (fieldName) {
    if (!data[fieldName]) {
      errors[fieldName] = FIELD_LABELS[fieldName] + " wajib diisi.";
    } else if (data[fieldName].length > FIELD_LIMITS[fieldName]) {
      errors[fieldName] = FIELD_LABELS[fieldName] + " maksimal " + FIELD_LIMITS[fieldName] + " karakter.";
    }
  });

  if (!data.serviceDate) {
    errors.serviceDate = "Tanggal servis wajib diisi.";
  } else if (!isValidDateString(data.serviceDate)) {
    errors.serviceDate = "Tanggal servis tidak valid.";
  }

  if (!Object.prototype.hasOwnProperty.call(STATUS_LABELS, data.status)) {
    errors.status = "Pilih status Menunggu, Dikerjakan, atau Selesai.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors: errors,
    data: data
  };
}

function sanitizeStoredTask(rawTask, seenIds) {
  if (!rawTask || typeof rawTask !== "object" || Array.isArray(rawTask)) {
    return null;
  }

  const id = typeof rawTask.id === "string" || typeof rawTask.id === "number"
    ? String(rawTask.id).trim()
    : "";
  if (!id || seenIds.has(id)) {
    return null;
  }

  const validation = validateTaskData(rawTask);
  if (!validation.valid) {
    return null;
  }

  seenIds.add(id);
  return Object.assign({ id: id }, validation.data);
}

function persistTasks(nextTasks) {
  const payload = {
    version: 1,
    initialized: true,
    tasks: nextTasks
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function loadTasks() {
  let rawValue;
  try {
    rawValue = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return {
      tasks: [],
      notice: "LocalStorage tidak tersedia di browser ini. Data tidak dapat dimuat atau disimpan."
    };
  }

  if (rawValue === null) {
    const sampleTasks = createSampleTasks();
    try {
      persistTasks(sampleTasks);
      return { tasks: sampleTasks, notice: "" };
    } catch (error) {
      return {
        tasks: sampleTasks,
        notice: "Data contoh ditampilkan, tetapi LocalStorage gagal menyimpan data. Perubahan berikutnya mungkin tidak tersimpan."
      };
    }
  }

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch (error) {
    return {
      tasks: [],
      notice: "Data tersimpan rusak dan tidak dapat dibaca. Data lama tidak ditampilkan; simpan pekerjaan baru untuk mengganti data yang rusak."
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
      parsed.initialized !== true || !Array.isArray(parsed.tasks)) {
    return {
      tasks: [],
      notice: "Format data tersimpan tidak sesuai. Data lama tidak ditampilkan; simpan pekerjaan baru untuk mengganti data tersebut."
    };
  }

  const seenIds = new Set();
  const validTasks = [];
  let invalidCount = 0;
  parsed.tasks.forEach(function (rawTask) {
    const task = sanitizeStoredTask(rawTask, seenIds);
    if (task) {
      validTasks.push(task);
    } else {
      invalidCount += 1;
    }
  });

  return {
    tasks: validTasks,
    notice: invalidCount > 0
      ? invalidCount + " data tersimpan tidak valid dan tidak ditampilkan."
      : ""
  };
}

function showToast(message, type) {
  const toastType = type === "error" ? "error" : "success";
  const toast = document.createElement("div");
  toast.className = "toast toast-" + toastType;
  toast.setAttribute("role", toastType === "error" ? "alert" : "status");

  const text = document.createElement("p");
  text.textContent = message;

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "toast-close";
  closeButton.setAttribute("aria-label", "Tutup notifikasi");
  closeButton.textContent = "×";
  closeButton.addEventListener("click", function () {
    toast.remove();
  });

  toast.append(text, closeButton);
  elements.toastRegion.appendChild(toast);

  while (elements.toastRegion.children.length > 3) {
    elements.toastRegion.firstElementChild.remove();
  }

  window.setTimeout(function () {
    toast.remove();
  }, toastType === "error" ? 6500 : 4200);
}

function commitTasks(nextTasks, successMessage, options) {
  const settings = options || {};
  try {
    persistTasks(nextTasks);
  } catch (error) {
    render();
    if (settings.focusStatusId) {
      focusStatusSelect(settings.focusStatusId);
    }
    showToast(
      "Data gagal disimpan ke LocalStorage. Perubahan tidak diterapkan. Periksa pengaturan browser atau ruang penyimpanan, lalu coba lagi.",
      "error"
    );
    return false;
  }

  tasks = nextTasks;
  render();
  if (successMessage) {
    showToast(successMessage, "success");
  }
  if (settings.focusStatusId) {
    focusStatusSelect(settings.focusStatusId);
  }
  return true;
}

function normalizeForSearch(value) {
  return value.toLocaleLowerCase("id-ID").trim();
}

function normalizePlate(value) {
  return value.toLocaleLowerCase("id-ID").replace(/[^a-z0-9]/g, "");
}

function getFilteredTasks() {
  const query = normalizeForSearch(elements.searchInput.value);
  const plateQuery = normalizePlate(elements.searchInput.value);
  const selectedDate = elements.dateFilter.value;

  return tasks.filter(function (task) {
    const matchesSearch = !query ||
      normalizeForSearch(task.customerName).includes(query) ||
      (plateQuery !== "" && normalizePlate(task.plateNumber).includes(plateQuery));
    const matchesDate = !selectedDate || task.serviceDate === selectedDate;
    return matchesSearch && matchesDate;
  });
}

function formatDate(value) {
  const parts = value.split("-").map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function renderSummary() {
  const counts = {
    menunggu: 0,
    dikerjakan: 0,
    selesai: 0
  };
  tasks.forEach(function (task) {
    counts[task.status] += 1;
  });

  elements.summaryTotal.textContent = String(tasks.length);
  elements.summaryWaiting.textContent = String(counts.menunggu);
  elements.summaryWorking.textContent = String(counts.dikerjakan);
  elements.summaryDone.textContent = String(counts.selesai);
}

function createCell(label, className) {
  const cell = document.createElement("td");
  cell.dataset.label = label;
  if (className) {
    cell.className = className;
  }
  return cell;
}

function createTextCell(label, text, className) {
  const cell = createCell(label, className);
  cell.textContent = text;
  return cell;
}

function createStatusSelect(task) {
  const select = document.createElement("select");
  select.className = "status-select status-" + task.status;
  select.dataset.taskId = task.id;
  select.setAttribute(
    "aria-label",
    "Status pekerjaan " + task.customerName + ", nomor polisi " + task.plateNumber
  );

  Object.keys(STATUS_LABELS).forEach(function (status) {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = STATUS_LABELS[status];
    option.selected = status === task.status;
    select.appendChild(option);
  });

  select.addEventListener("change", function () {
    const nextStatus = select.value;
    if (!Object.prototype.hasOwnProperty.call(STATUS_LABELS, nextStatus) || nextStatus === task.status) {
      render();
      focusStatusSelect(task.id);
      return;
    }

    const nextTasks = tasks.map(function (item) {
      return item.id === task.id
        ? Object.assign({}, item, { status: nextStatus })
        : item;
    });
    commitTasks(
      nextTasks,
      "Status pekerjaan " + task.customerName + " diubah menjadi " + STATUS_LABELS[nextStatus] + ".",
      { focusStatusId: task.id }
    );
  });

  return select;
}

function createActionButton(text, className, ariaLabel, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button small-button " + className;
  button.textContent = text;
  button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", function () {
    onClick(button);
  });
  return button;
}

function createTaskRow(task) {
  const row = document.createElement("tr");

  const customerCell = createCell("Pelanggan", "customer-cell");
  const customerName = document.createElement("span");
  customerName.className = "customer-name";
  customerName.textContent = task.customerName;
  customerCell.appendChild(customerName);

  const plateCell = createCell("No. Polisi", "plate-cell");
  const plateNumber = document.createElement("span");
  plateNumber.className = "plate-number";
  plateNumber.textContent = task.plateNumber;
  plateCell.appendChild(plateNumber);

  const statusCell = createCell("Status");
  statusCell.appendChild(createStatusSelect(task));

  const actionCell = createCell("Aksi");
  const actions = document.createElement("div");
  actions.className = "row-actions";
  actions.append(
    createActionButton(
      "Edit",
      "edit-button",
      "Edit pekerjaan " + task.customerName + ", nomor polisi " + task.plateNumber,
      function (button) {
        openEditModal(task.id, button);
      }
    ),
    createActionButton(
      "Hapus",
      "delete-button",
      "Hapus pekerjaan " + task.customerName + ", nomor polisi " + task.plateNumber,
      function (button) {
        requestDeleteTask(task.id, button);
      }
    )
  );
  actionCell.appendChild(actions);

  row.append(
    customerCell,
    plateCell,
    createTextCell("Kendaraan", task.vehicleType),
    createTextCell("Jenis Servis", task.serviceType),
    createTextCell("Tanggal", formatDate(task.serviceDate)),
    createTextCell("Mekanik", task.mechanicName),
    statusCell,
    actionCell
  );
  return row;
}

function createEmptyRow() {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "empty-state";
  cell.colSpan = 8;

  const title = document.createElement("strong");
  const description = document.createElement("span");
  const hasFilter = elements.searchInput.value.trim() !== "" || elements.dateFilter.value !== "";

  if (tasks.length === 0) {
    title.textContent = "Belum ada pekerjaan servis";
    description.textContent = "Klik Tambah Pekerjaan untuk mencatat pekerjaan pertama.";
  } else if (hasFilter) {
    title.textContent = "Tidak ada pekerjaan yang cocok";
    description.textContent = "Coba ubah kata pencarian atau tanggal, atau klik Reset untuk menampilkan semua pekerjaan.";
  } else {
    title.textContent = "Tidak ada pekerjaan untuk ditampilkan";
    description.textContent = "Data pekerjaan akan muncul di sini.";
  }

  cell.append(title, description);
  row.appendChild(cell);
  return row;
}

function render() {
  renderSummary();
  const filteredTasks = getFilteredTasks();
  elements.resultInfo.textContent =
    "Menampilkan " + filteredTasks.length + " dari " + tasks.length + " pekerjaan";

  const rows = filteredTasks.length > 0
    ? filteredTasks.map(createTaskRow)
    : [createEmptyRow()];
  elements.taskTableBody.replaceChildren.apply(elements.taskTableBody, rows);
}

function focusStatusSelect(taskId) {
  const selects = elements.taskTableBody.querySelectorAll(".status-select");
  for (const select of selects) {
    if (select.dataset.taskId === taskId) {
      select.focus();
      return true;
    }
  }
  return false;
}

function readFormData() {
  return {
    customerName: elements.fields.customerName.value,
    plateNumber: elements.fields.plateNumber.value,
    vehicleType: elements.fields.vehicleType.value,
    serviceType: elements.fields.serviceType.value,
    serviceDate: elements.fields.serviceDate.value,
    mechanicName: elements.fields.mechanicName.value,
    status: elements.fields.status.value
  };
}

function getFormSnapshot() {
  return JSON.stringify(readFormData());
}

function clearFieldError(fieldName) {
  elements.fields[fieldName].removeAttribute("aria-invalid");
  elements.errors[fieldName].textContent = "";
  elements.errors[fieldName].hidden = true;
}

function clearAllFieldErrors() {
  Object.keys(elements.fields).forEach(clearFieldError);
}

function showFieldErrors(errors) {
  clearAllFieldErrors();
  let firstInvalidField = null;
  Object.keys(errors).forEach(function (fieldName) {
    elements.fields[fieldName].setAttribute("aria-invalid", "true");
    elements.errors[fieldName].textContent = errors[fieldName];
    elements.errors[fieldName].hidden = false;
    if (!firstInvalidField) {
      firstInvalidField = elements.fields[fieldName];
    }
  });
  if (firstInvalidField) {
    firstInvalidField.focus();
  }
}

function fillForm(data) {
  elements.fields.customerName.value = data.customerName;
  elements.fields.plateNumber.value = data.plateNumber;
  elements.fields.vehicleType.value = data.vehicleType;
  elements.fields.serviceType.value = data.serviceType;
  elements.fields.serviceDate.value = data.serviceDate;
  elements.fields.mechanicName.value = data.mechanicName;
  elements.fields.status.value = data.status;
  clearAllFieldErrors();
  initialFormSnapshot = getFormSnapshot();
}

function updateModalOpenClass() {
  const anyModalOpen = !elements.taskModalOverlay.hidden || !elements.confirmModalOverlay.hidden;
  document.body.classList.toggle("modal-open", anyModalOpen);
}

function openTaskModal(trigger) {
  taskModalReturnFocus = trigger || document.activeElement;
  elements.taskModalOverlay.hidden = false;
  updateModalOpenClass();
  elements.fields.customerName.focus();
  elements.fields.customerName.select();
}

function openAddModal(trigger) {
  editingTaskId = null;
  elements.taskModalTitle.textContent = "Tambah Pekerjaan";
  elements.taskModalDescription.textContent = "Isi data pekerjaan servis kendaraan.";
  elements.saveTaskButton.textContent = "Simpan Pekerjaan";
  fillForm({
    customerName: "",
    plateNumber: "",
    vehicleType: "",
    serviceType: "",
    serviceDate: toDateInputValue(new Date()),
    mechanicName: "",
    status: "menunggu"
  });
  openTaskModal(trigger);
}

function openEditModal(taskId, trigger) {
  const task = tasks.find(function (item) {
    return item.id === taskId;
  });
  if (!task) {
    showToast("Pekerjaan yang dipilih tidak ditemukan. Daftar telah diperbarui.", "error");
    render();
    return;
  }

  editingTaskId = task.id;
  elements.taskModalTitle.textContent = "Edit Pekerjaan";
  elements.taskModalDescription.textContent = "Ubah data pekerjaan servis kendaraan yang dipilih.";
  elements.saveTaskButton.textContent = "Simpan Perubahan";
  fillForm(task);
  openTaskModal(trigger);
}

function closeTaskModal(options) {
  const settings = options || {};
  elements.taskModalOverlay.hidden = true;
  editingTaskId = null;
  updateModalOpenClass();

  if (settings.focusElement && settings.focusElement.isConnected) {
    settings.focusElement.focus();
  } else if (settings.focusStatusId && focusStatusSelect(settings.focusStatusId)) {
    return;
  } else if (taskModalReturnFocus && taskModalReturnFocus.isConnected) {
    taskModalReturnFocus.focus();
  } else {
    elements.addTaskButton.focus();
  }
  taskModalReturnFocus = null;
}

function requestCloseTaskModal() {
  if (elements.taskModalOverlay.hidden) {
    return;
  }

  if (getFormSnapshot() !== initialFormSnapshot) {
    openConfirm({
      title: "Buang Perubahan?",
      message: "Formulir sudah diubah tetapi belum disimpan. Jika Anda melanjutkan, perubahan tersebut akan dibuang.",
      acceptLabel: "Ya, Buang Perubahan",
      danger: true,
      onAccept: function () {
        closeTaskModal();
      }
    });
    return;
  }

  closeTaskModal();
}

function requestDeleteTask(taskId, trigger) {
  const task = tasks.find(function (item) {
    return item.id === taskId;
  });
  if (!task) {
    showToast("Pekerjaan yang dipilih tidak ditemukan. Daftar telah diperbarui.", "error");
    render();
    return;
  }

  confirmReturnFocus = trigger || document.activeElement;
  openConfirm({
    title: "Hapus Pekerjaan?",
    message: "Pekerjaan " + task.customerName + " (" + task.plateNumber + ") akan dihapus permanen dari browser ini.",
    acceptLabel: "Ya, Hapus",
    danger: true,
    onAccept: function () {
      const nextTasks = tasks.filter(function (item) {
        return item.id !== task.id;
      });
      const saved = commitTasks(
        nextTasks,
        "Pekerjaan " + task.customerName + " berhasil dihapus."
      );
      if (saved) {
        elements.addTaskButton.focus();
      }
    }
  });
}

function openConfirm(options) {
  const activeElement = document.activeElement;
  if (activeElement && activeElement !== document.body && activeElement.isConnected) {
    confirmReturnFocus = activeElement;
  } else if (!elements.taskModalOverlay.hidden) {
    confirmReturnFocus = elements.cancelTaskButton;
  } else {
    confirmReturnFocus = elements.addTaskButton;
  }
  confirmAction = options.onAccept;
  elements.confirmModalTitle.textContent = options.title;
  elements.confirmModalMessage.textContent = options.message;
  elements.acceptConfirmButton.textContent = options.acceptLabel;
  elements.acceptConfirmButton.className = options.danger
    ? "button button-danger"
    : "button button-primary";
  elements.confirmModalOverlay.hidden = false;
  updateModalOpenClass();
  elements.cancelConfirmButton.focus();
}

function closeConfirm(restoreFocus) {
  elements.confirmModalOverlay.hidden = true;
  confirmAction = null;
  updateModalOpenClass();

  if (restoreFocus !== false) {
    if (confirmReturnFocus && confirmReturnFocus.isConnected) {
      confirmReturnFocus.focus();
    } else if (!elements.taskModalOverlay.hidden) {
      elements.fields.customerName.focus();
    } else {
      elements.addTaskButton.focus();
    }
  }
  confirmReturnFocus = null;
}

function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
  )).filter(function (element) {
    return !element.closest("[hidden]");
  });
}

function handleModalKeydown(event) {
  const confirmOpen = !elements.confirmModalOverlay.hidden;
  const taskOpen = !elements.taskModalOverlay.hidden;
  if (!confirmOpen && !taskOpen) {
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    if (confirmOpen) {
      closeConfirm();
    } else {
      requestCloseTaskModal();
    }
    return;
  }

  if (event.key !== "Tab") {
    return;
  }

  const activeOverlay = confirmOpen
    ? elements.confirmModalOverlay
    : elements.taskModalOverlay;
  const focusable = getFocusableElements(activeOverlay);
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!activeOverlay.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function handleTaskSubmit(event) {
  event.preventDefault();
  const validation = validateTaskData(readFormData());
  if (!validation.valid) {
    showFieldErrors(validation.errors);
    showToast("Formulir belum dapat disimpan. Periksa kolom yang ditandai.", "error");
    return;
  }

  clearAllFieldErrors();
  let savedTaskId;
  let nextTasks;
  let successMessage;

  if (editingTaskId) {
    const existingTask = tasks.find(function (item) {
      return item.id === editingTaskId;
    });
    if (!existingTask) {
      showToast("Pekerjaan yang diedit tidak ditemukan. Tutup formulir dan perbarui daftar.", "error");
      return;
    }
    savedTaskId = existingTask.id;
    nextTasks = tasks.map(function (item) {
      return item.id === savedTaskId
        ? Object.assign({ id: savedTaskId }, validation.data)
        : item;
    });
    successMessage = "Pekerjaan " + validation.data.customerName + " berhasil diperbarui.";
  } else {
    savedTaskId = createId();
    nextTasks = [Object.assign({ id: savedTaskId }, validation.data)].concat(tasks);
    successMessage = "Pekerjaan " + validation.data.customerName + " berhasil ditambahkan.";
  }

  const saved = commitTasks(nextTasks, successMessage);
  if (saved) {
    initialFormSnapshot = getFormSnapshot();
    closeTaskModal({ focusStatusId: savedTaskId });
  }
}

function initialize() {
  const loaded = loadTasks();
  tasks = loaded.tasks;
  render();
  if (loaded.notice) {
    showToast(loaded.notice, "error");
  }
}

elements.addTaskButton.addEventListener("click", function () {
  openAddModal(elements.addTaskButton);
});
elements.closeTaskModalButton.addEventListener("click", requestCloseTaskModal);
elements.cancelTaskButton.addEventListener("click", requestCloseTaskModal);
elements.taskForm.addEventListener("submit", handleTaskSubmit);
elements.taskModalOverlay.addEventListener("click", function (event) {
  if (event.target === elements.taskModalOverlay) {
    requestCloseTaskModal();
  }
});

elements.closeConfirmButton.addEventListener("click", function () {
  closeConfirm();
});
elements.cancelConfirmButton.addEventListener("click", function () {
  closeConfirm();
});
elements.acceptConfirmButton.addEventListener("click", function () {
  const action = confirmAction;
  closeConfirm(false);
  if (typeof action === "function") {
    action();
  }
});
elements.confirmModalOverlay.addEventListener("click", function (event) {
  if (event.target === elements.confirmModalOverlay) {
    closeConfirm();
  }
});

elements.searchInput.addEventListener("input", render);
elements.dateFilter.addEventListener("change", render);
elements.resetFilterButton.addEventListener("click", function () {
  elements.searchInput.value = "";
  elements.dateFilter.value = "";
  render();
  elements.searchInput.focus();
});

Object.keys(elements.fields).forEach(function (fieldName) {
  elements.fields[fieldName].addEventListener("input", function () {
    clearFieldError(fieldName);
  });
  elements.fields[fieldName].addEventListener("change", function () {
    clearFieldError(fieldName);
  });
});

document.addEventListener("keydown", handleModalKeydown);

initialize();
