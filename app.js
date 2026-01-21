const STORAGE_KEY = "loanPlatformData";

const state = loadState();
let journeyDraft = createJourneyDraft();
const editing = {
  apiId: null,
  journeyId: null,
  componentId: null,
  productId: null,
  rmId: null,
};

const navLinks = document.querySelectorAll(".nav a");
const roleSelect = document.getElementById("roleSelect");
const activeRole = document.getElementById("activeRole");
const todayDate = document.getElementById("todayDate");
const toast = document.getElementById("toast");

const apiForm = document.getElementById("apiForm");
const apiList = document.getElementById("apiList");
const addApiBtn = document.getElementById("addApiBtn");
const resetApiBtn = document.getElementById("resetApiBtn");

const journeyList = document.getElementById("journeyList");
const journeyForm = document.getElementById("journeyForm");
const createJourneyBtn = document.getElementById("createJourneyBtn");
const saveJourneyBtn = document.getElementById("saveJourneyBtn");
const resetJourneyBtn = document.getElementById("resetJourneyBtn");

const componentForm = document.getElementById("componentForm");
const componentList = document.getElementById("componentList");
const componentFormTitle = document.getElementById("componentFormTitle");
const addComponentBtn = document.getElementById("addComponentBtn");
const resetComponentBtn = document.getElementById("resetComponentBtn");

const componentType = document.getElementById("componentType");
const inputFieldConfig = document.getElementById("inputFieldConfig");
const inputFieldType = document.getElementById("inputFieldType");
const textValidationFields = document.getElementById("textValidationFields");
const numericValidationFields = document.getElementById("numericValidationFields");
const documentConfig = document.getElementById("documentConfig");
const apiConfig = document.getElementById("apiConfig");

const productForm = document.getElementById("productForm");
const productList = document.getElementById("productList");
const productJourneySelect = document.getElementById("productJourney");
const addProductBtn = document.getElementById("addProductBtn");
const resetProductBtn = document.getElementById("resetProductBtn");
const productBannerHint = document.getElementById("productBannerHint");

const rmForm = document.getElementById("rmForm");
const rmList = document.getElementById("rmList");
const resetRmBtn = document.getElementById("resetRmBtn");
const importCsvBtn = document.getElementById("importCsvBtn");
const rmCsv = document.getElementById("rmCsv");

init();

function init() {
  todayDate.textContent = new Date().toLocaleDateString();
  roleSelect.value = state.role;
  activeRole.textContent = state.role;

  roleSelect.addEventListener("change", () => {
    state.role = roleSelect.value;
    activeRole.textContent = state.role;
    saveState();
    showToast(`Role switched to ${state.role}`);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setActiveLink(link));
  });

  addApiBtn.addEventListener("click", () => {
    apiForm.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("apiName").focus();
  });
  resetApiBtn.addEventListener("click", resetApiForm);
  apiForm.addEventListener("submit", handleApiSubmit);
  apiList.addEventListener("click", handleApiListClick);

  createJourneyBtn.addEventListener("click", () => {
    document
      .getElementById("journey-builder")
      .scrollIntoView({ behavior: "smooth", block: "start" });
  });
  addComponentBtn.addEventListener("click", () => {
    componentForm.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("componentHeading").focus();
  });

  saveJourneyBtn.addEventListener("click", handleJourneySave);
  resetJourneyBtn.addEventListener("click", resetJourneyBuilder);

  componentForm.addEventListener("submit", handleComponentSubmit);
  resetComponentBtn.addEventListener("click", resetComponentForm);
  componentType.addEventListener("change", updateComponentConfigVisibility);
  inputFieldType.addEventListener("change", updateInputValidationVisibility);
  componentList.addEventListener("click", handleComponentListClick);
  componentList.addEventListener("dragstart", handleDragStart);
  componentList.addEventListener("dragend", handleDragEnd);
  componentList.addEventListener("dragover", handleDragOver);

  addProductBtn.addEventListener("click", () => {
    productForm.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("productHeading").focus();
  });
  productForm.addEventListener("submit", handleProductSubmit);
  resetProductBtn.addEventListener("click", resetProductForm);
  productList.addEventListener("click", handleProductListClick);

  rmForm.addEventListener("submit", handleRmSubmit);
  resetRmBtn.addEventListener("click", resetRmForm);
  rmList.addEventListener("click", handleRmListClick);
  importCsvBtn.addEventListener("click", handleCsvImport);

  updateComponentConfigVisibility();
  updateInputValidationVisibility();
  renderAll();
  setActiveLink(navLinks[0]);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        role: "Super Admin",
        apis: [],
        journeys: [],
        products: [],
        rms: [],
      };
    }
    const parsed = JSON.parse(raw);
    return {
      role: parsed.role || "Super Admin",
      apis: Array.isArray(parsed.apis) ? parsed.apis : [],
      journeys: Array.isArray(parsed.journeys) ? parsed.journeys : [],
      products: Array.isArray(parsed.products) ? parsed.products : [],
      rms: Array.isArray(parsed.rms) ? parsed.rms : [],
    };
  } catch (error) {
    return {
      role: "Super Admin",
      apis: [],
      journeys: [],
      products: [],
      rms: [],
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateOverview();
}

function renderAll() {
  renderApiList();
  renderJourneyList();
  renderComponentList();
  renderProductList();
  renderRmList();
  updateJourneyOptions();
  updateApiOptions();
  updateComponentInputOptions();
  updateOverview();
}

function updateOverview() {
  const apiCount = document.getElementById("apiCount");
  const journeyCount = document.getElementById("journeyCount");
  const productCount = document.getElementById("productCount");
  const rmCount = document.getElementById("rmCount");

  apiCount.textContent = state.apis.length;
  journeyCount.textContent = state.journeys.filter(
    (journey) => journey.status === "active"
  ).length;
  productCount.textContent = state.products.length;
  rmCount.textContent = state.rms.length;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  setTimeout(() => toast.classList.remove("visible"), 2000);
}

function setActiveLink(activeLink) {
  navLinks.forEach((link) => link.classList.remove("active"));
  if (activeLink) {
    activeLink.classList.add("active");
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function createJourneyDraft() {
  return {
    id: null,
    name: "",
    description: "",
    status: "active",
    cta: {
      text: "Start now",
      color: "#2563eb",
      icon: "None",
    },
    components: [],
  };
}

function handleApiSubmit(event) {
  event.preventDefault();
  const apiData = {
    id: editing.apiId || generateId("api"),
    name: document.getElementById("apiName").value.trim(),
    method: document.getElementById("apiMethod").value,
    endpoint: document.getElementById("apiEndpoint").value.trim(),
    token: document.getElementById("apiToken").value.trim(),
    curl: document.getElementById("apiCurl").value.trim(),
    description: document.getElementById("apiDescription").value.trim(),
    enabled: document.getElementById("apiEnabled").checked,
  };

  if (!apiData.name || !apiData.endpoint || !apiData.token || !apiData.curl) {
    showToast("Please fill in all required API fields.");
    return;
  }

  if (editing.apiId) {
    state.apis = state.apis.map((api) =>
      api.id === editing.apiId ? apiData : api
    );
    showToast("API updated.");
  } else {
    state.apis.unshift(apiData);
    showToast("API added.");
  }

  saveState();
  renderApiList();
  updateApiOptions();
  resetApiForm();
}

function renderApiList() {
  if (!state.apis.length) {
    apiList.innerHTML =
      '<p class="empty">No APIs added yet. Use "Add API" to create one.</p>';
    return;
  }

  const rows = state.apis
    .map((api) => {
      const statusClass = api.enabled ? "enabled" : "disabled";
      const statusText = api.enabled ? "Enabled" : "Disabled";
      return `<tr>
        <td>
          <strong>${escapeHtml(api.name)}</strong><br />
          <span class="muted">${escapeHtml(api.method)}</span>
        </td>
        <td>${escapeHtml(api.endpoint)}</td>
        <td><span class="status ${statusClass}">${statusText}</span></td>
        <td>
          <button class="link" data-action="edit-api" data-id="${api.id}">Edit</button>
          <button class="link" data-action="toggle-api" data-id="${api.id}">
            ${api.enabled ? "Disable" : "Enable"}
          </button>
        </td>
      </tr>`;
    })
    .join("");

  apiList.innerHTML = `<table>
    <thead>
      <tr>
        <th>API</th>
        <th>Endpoint</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function handleApiListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const apiId = button.dataset.id;
  const action = button.dataset.action;
  const api = state.apis.find((item) => item.id === apiId);
  if (!api) return;

  if (action === "edit-api") {
    editing.apiId = api.id;
    document.getElementById("apiId").value = api.id;
    document.getElementById("apiName").value = api.name;
    document.getElementById("apiMethod").value = api.method;
    document.getElementById("apiEndpoint").value = api.endpoint;
    document.getElementById("apiToken").value = api.token;
    document.getElementById("apiCurl").value = api.curl;
    document.getElementById("apiDescription").value = api.description;
    document.getElementById("apiEnabled").checked = api.enabled;
    updateApiFormMode(true);
    apiForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (action === "toggle-api") {
    api.enabled = !api.enabled;
    saveState();
    renderApiList();
    updateApiOptions();
  }
}

function resetApiForm() {
  apiForm.reset();
  document.getElementById("apiEnabled").checked = true;
  editing.apiId = null;
  updateApiFormMode(false);
}

function updateApiFormMode(isEditing) {
  const submitButton = apiForm.querySelector("button[type='submit']");
  submitButton.textContent = isEditing ? "Update API" : "Save API";
}

function renderJourneyList() {
  const activeJourneys = state.journeys.filter(
    (journey) => journey.status === "active"
  );

  if (!activeJourneys.length) {
    journeyList.innerHTML =
      '<p class="empty">No active journeys yet. Create one in the builder.</p>';
    return;
  }

  journeyList.innerHTML = activeJourneys
    .map((journey) => {
      const ctaLabel = `${journey.cta.text} (${journey.cta.icon})`;
      return `<div class="card">
        <h3>${escapeHtml(journey.name)}</h3>
        <p class="muted">${escapeHtml(journey.description || "No description.")}</p>
        <p class="badge">Components: ${journey.components.length}</p>
        <p class="badge">Status: ${journey.status}</p>
        <div class="cta-preview" style="border-color: ${journey.cta.color}">
          CTA: ${escapeHtml(ctaLabel)}
        </div>
        <div class="actions">
          <button class="link" data-action="edit-journey" data-id="${journey.id}">
            Edit
          </button>
        </div>
      </div>`;
    })
    .join("");

  journeyList.querySelectorAll("button[data-action='edit-journey']").forEach(
    (button) => {
      button.addEventListener("click", () => {
        const journeyId = button.dataset.id;
        const journey = state.journeys.find((item) => item.id === journeyId);
        if (!journey) return;
        loadJourneyForEdit(journey);
      });
    }
  );
}

function handleJourneySave() {
  const name = document.getElementById("journeyName").value.trim();
  const status = document.getElementById("journeyStatus").value;
  const description = document
    .getElementById("journeyDescription")
    .value.trim();
  const ctaText = document.getElementById("journeyCtaText").value;
  const ctaColor = document.getElementById("journeyCtaColor").value;
  const ctaIcon = document.getElementById("journeyCtaIcon").value;

  if (!name) {
    showToast("Please add a journey name.");
    return;
  }

  if (!journeyDraft.components.length) {
    showToast("Add at least one component before saving.");
    return;
  }

  const journeyPayload = {
    id: editing.journeyId || generateId("journey"),
    name,
    status,
    description,
    cta: {
      text: ctaText,
      color: ctaColor,
      icon: ctaIcon,
    },
    components: journeyDraft.components.map((component) => ({ ...component })),
  };

  if (editing.journeyId) {
    state.journeys = state.journeys.map((journey) =>
      journey.id === editing.journeyId ? journeyPayload : journey
    );
    showToast("Journey updated.");
  } else {
    state.journeys.unshift(journeyPayload);
    showToast("Journey saved.");
  }

  saveState();
  resetJourneyBuilder();
  renderJourneyList();
  updateJourneyOptions();
}

function resetJourneyBuilder() {
  journeyDraft = createJourneyDraft();
  editing.journeyId = null;
  journeyForm.reset();
  document.getElementById("journeyCtaColor").value = "#2563eb";
  document.getElementById("journeyCtaIcon").value = "None";
  document.getElementById("journeyStatus").value = "active";
  renderComponentList();
  updateComponentInputOptions();
  resetComponentForm();
}

function loadJourneyForEdit(journey) {
  journeyDraft = {
    id: journey.id,
    name: journey.name,
    description: journey.description,
    status: journey.status,
    cta: { ...journey.cta },
    components: journey.components.map((component) => ({ ...component })),
  };
  editing.journeyId = journey.id;
  document.getElementById("journeyId").value = journey.id;
  document.getElementById("journeyName").value = journey.name;
  document.getElementById("journeyStatus").value = journey.status;
  document.getElementById("journeyDescription").value =
    journey.description || "";
  document.getElementById("journeyCtaText").value = journey.cta.text;
  document.getElementById("journeyCtaColor").value = journey.cta.color;
  document.getElementById("journeyCtaIcon").value = journey.cta.icon;
  renderComponentList();
  updateComponentInputOptions();
  document
    .getElementById("journey-builder")
    .scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleComponentSubmit(event) {
  event.preventDefault();
  const heading = document.getElementById("componentHeading").value.trim();
  const subheading = document.getElementById("componentSubheading").value.trim();
  const type = document.getElementById("componentType").value;
  const stepLabel = document.getElementById("componentStep").value.trim();
  const ctaText = document.getElementById("componentCtaText").value;
  const ctaColor = document.getElementById("componentCtaColor").value;
  const ctaIcon = document.getElementById("componentCtaIcon").value;

  if (!heading || !subheading) {
    showToast("Component heading and subheading are required.");
    return;
  }

  const componentData = {
    id: editing.componentId || generateId("component"),
    heading,
    subheading,
    type,
    stepLabel,
    cta: {
      text: ctaText,
      color: ctaColor,
      icon: ctaIcon,
    },
  };

  if (type === "input") {
    componentData.input = {
      fieldType: document.getElementById("inputFieldType").value,
      placeholder: document.getElementById("inputPlaceholder").value.trim(),
      validations: {
        minChars: document.getElementById("minChars").value,
        minCharsError: document.getElementById("minCharsError").value.trim(),
        maxChars: document.getElementById("maxChars").value,
        maxCharsError: document.getElementById("maxCharsError").value.trim(),
        minValue: document.getElementById("minValue").value,
        minValueError: document.getElementById("minValueError").value.trim(),
        maxValue: document.getElementById("maxValue").value,
        maxValueError: document.getElementById("maxValueError").value.trim(),
        equalValue: document.getElementById("equalValue").value,
        equalValueError: document.getElementById("equalValueError").value.trim(),
      },
    };
  }

  if (type === "document") {
    const selectedOptions = getSelectedOptions("documentFileTypes");
    componentData.document = {
      fileTypes: selectedOptions,
      maxSize: document.getElementById("documentMaxSize").value,
      instructions: document.getElementById("documentInstructions").value.trim(),
    };
  }

  if (type === "api") {
    componentData.api = {
      apiId: document.getElementById("componentApiSelect").value,
      inputComponentId: document.getElementById("componentInputSelect").value,
      successCodes: getSelectedOptions("apiSuccessCodes"),
    };
  }

  if (editing.componentId) {
    journeyDraft.components = journeyDraft.components.map((component) =>
      component.id === editing.componentId ? componentData : component
    );
    showToast("Component updated.");
  } else {
    journeyDraft.components.push(componentData);
    showToast("Component added.");
  }

  renderComponentList();
  updateComponentInputOptions();
  resetComponentForm();
}

function renderComponentList() {
  if (!journeyDraft.components.length) {
    componentList.innerHTML =
      '<li class="empty">No components added yet.</li>';
    return;
  }

  componentList.innerHTML = journeyDraft.components
    .map((component, index) => {
      const typeLabel =
        component.type === "input"
          ? "Input field"
          : component.type === "document"
          ? "Document upload"
          : "API";
      const stepText = component.stepLabel
        ? `Step ${index + 1}: ${component.stepLabel}`
        : `Step ${index + 1}`;
      return `<li class="sortable-item" data-id="${component.id}">
        <span class="drag-handle" draggable="true" title="Drag to reorder">
          ::
        </span>
        <div class="component-info">
          <strong>${escapeHtml(stepText)}</strong>
          <div>${escapeHtml(component.heading)} - ${escapeHtml(typeLabel)}</div>
          <div class="muted">CTA: ${escapeHtml(
            `${component.cta.text} (${component.cta.icon})`
          )}</div>
        </div>
        <div class="component-actions">
          <button class="link" data-action="edit-component" data-id="${
            component.id
          }">Edit</button>
          <button class="link" data-action="remove-component" data-id="${
            component.id
          }">Remove</button>
        </div>
      </li>`;
    })
    .join("");
}

function handleComponentListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const componentId = button.dataset.id;
  const action = button.dataset.action;
  const component = journeyDraft.components.find(
    (item) => item.id === componentId
  );
  if (!component) return;

  if (action === "edit-component") {
    loadComponentForEdit(component);
  }

  if (action === "remove-component") {
    journeyDraft.components = journeyDraft.components.filter(
      (item) => item.id !== componentId
    );
    renderComponentList();
    updateComponentInputOptions();
    showToast("Component removed.");
  }
}

function loadComponentForEdit(component) {
  editing.componentId = component.id;
  componentFormTitle.textContent = "Edit component";
  componentForm.querySelector("button[type='submit']").textContent =
    "Update component";
  document.getElementById("componentId").value = component.id;
  document.getElementById("componentHeading").value = component.heading;
  document.getElementById("componentSubheading").value = component.subheading;
  document.getElementById("componentType").value = component.type;
  document.getElementById("componentStep").value = component.stepLabel || "";
  document.getElementById("componentCtaText").value = component.cta.text;
  document.getElementById("componentCtaColor").value = component.cta.color;
  document.getElementById("componentCtaIcon").value = component.cta.icon;
  updateComponentConfigVisibility();
  updateInputValidationVisibility();

  if (component.type === "input" && component.input) {
    document.getElementById("inputFieldType").value = component.input.fieldType;
    document.getElementById("inputPlaceholder").value =
      component.input.placeholder || "";
    updateInputValidationVisibility();
    document.getElementById("minChars").value =
      component.input.validations.minChars || "";
    document.getElementById("minCharsError").value =
      component.input.validations.minCharsError || "";
    document.getElementById("maxChars").value =
      component.input.validations.maxChars || "";
    document.getElementById("maxCharsError").value =
      component.input.validations.maxCharsError || "";
    document.getElementById("minValue").value =
      component.input.validations.minValue || "";
    document.getElementById("minValueError").value =
      component.input.validations.minValueError || "";
    document.getElementById("maxValue").value =
      component.input.validations.maxValue || "";
    document.getElementById("maxValueError").value =
      component.input.validations.maxValueError || "";
    document.getElementById("equalValue").value =
      component.input.validations.equalValue || "";
    document.getElementById("equalValueError").value =
      component.input.validations.equalValueError || "";
  }

  if (component.type === "document" && component.document) {
    setSelectedOptions("documentFileTypes", component.document.fileTypes || []);
    document.getElementById("documentMaxSize").value =
      component.document.maxSize || "";
    document.getElementById("documentInstructions").value =
      component.document.instructions || "";
  }

  if (component.type === "api" && component.api) {
    document.getElementById("componentApiSelect").value =
      component.api.apiId || "";
    updateComponentInputOptions();
    document.getElementById("componentInputSelect").value =
      component.api.inputComponentId || "";
    setSelectedOptions("apiSuccessCodes", component.api.successCodes || []);
  }

  componentForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetComponentForm() {
  componentForm.reset();
  editing.componentId = null;
  componentFormTitle.textContent = "Add component";
  componentForm.querySelector("button[type='submit']").textContent =
    "Save component";
  document.getElementById("componentCtaColor").value = "#1d4ed8";
  updateComponentConfigVisibility();
  updateInputValidationVisibility();
}

function updateComponentConfigVisibility() {
  const type = componentType.value;
  inputFieldConfig.style.display = type === "input" ? "block" : "none";
  documentConfig.style.display = type === "document" ? "block" : "none";
  apiConfig.style.display = type === "api" ? "block" : "none";
}

function updateInputValidationVisibility() {
  const fieldType = inputFieldType.value;
  const isNumeric = fieldType === "numeric";
  textValidationFields.style.display = isNumeric ? "none" : "grid";
  numericValidationFields.style.display = isNumeric ? "grid" : "none";
}

function handleDragStart(event) {
  const handle = event.target.closest(".drag-handle");
  if (!handle) return;
  const item = handle.closest(".sortable-item");
  if (!item) return;
  item.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
}

function handleDragEnd() {
  const dragging = componentList.querySelector(".dragging");
  if (dragging) {
    dragging.classList.remove("dragging");
  }
  syncComponentOrder();
}

function handleDragOver(event) {
  event.preventDefault();
  const dragging = componentList.querySelector(".dragging");
  if (!dragging) return;
  const afterElement = getDragAfterElement(componentList, event.clientY);
  if (afterElement == null) {
    componentList.appendChild(dragging);
  } else {
    componentList.insertBefore(dragging, afterElement);
  }
}

function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".sortable-item:not(.dragging)"),
  ];
  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset, element: child };
      }
      return closest;
    },
    { offset: Number.NEGATIVE_INFINITY, element: null }
  ).element;
}

function syncComponentOrder() {
  const orderedIds = [
    ...componentList.querySelectorAll(".sortable-item"),
  ].map((item) => item.dataset.id);
  journeyDraft.components = orderedIds
    .map((id) => journeyDraft.components.find((component) => component.id === id))
    .filter(Boolean);
  renderComponentList();
}

function updateApiOptions() {
  const apiSelect = document.getElementById("componentApiSelect");
  if (!state.apis.length) {
    apiSelect.innerHTML = '<option value="">No APIs yet</option>';
    apiSelect.disabled = true;
    return;
  }
  apiSelect.disabled = false;
  apiSelect.innerHTML = state.apis
    .map((api) => `<option value="${api.id}">${escapeHtml(api.name)}</option>`)
    .join("");
}

function updateComponentInputOptions() {
  const inputSelect = document.getElementById("componentInputSelect");
  const inputs = journeyDraft.components.filter(
    (component) => component.type !== "api"
  );
  if (!inputs.length) {
    inputSelect.innerHTML =
      '<option value="">No input components yet</option>';
    inputSelect.disabled = true;
    return;
  }
  inputSelect.disabled = false;
  inputSelect.innerHTML = inputs
    .map(
      (component) =>
        `<option value="${component.id}">${escapeHtml(
          component.heading
        )}</option>`
    )
    .join("");
}

function updateJourneyOptions() {
  if (!state.journeys.length) {
    productJourneySelect.innerHTML =
      '<option value="">No journeys available</option>';
    productJourneySelect.disabled = true;
    return;
  }
  productJourneySelect.disabled = false;
  productJourneySelect.innerHTML = state.journeys
    .map(
      (journey) =>
        `<option value="${journey.id}">${escapeHtml(journey.name)}</option>`
    )
    .join("");
}

function handleProductSubmit(event) {
  event.preventDefault();
  const heading = document.getElementById("productHeading").value.trim();
  const subheading = document.getElementById("productSubheading").value.trim();
  const description = document.getElementById("productDescription").value.trim();
  const faqs = document.getElementById("productFaqs").value.trim();
  const bannerInput = document.getElementById("productBanner");
  const bannerName =
    bannerInput.files && bannerInput.files[0]
      ? bannerInput.files[0].name
      : productBannerHint.dataset.filename || "";
  const journeyId = document.getElementById("productJourney").value;
  const ctaText = document.getElementById("productCtaText").value;
  const ctaColor = document.getElementById("productCtaColor").value;
  const ctaIcon = document.getElementById("productCtaIcon").value;
  const enabled = document.getElementById("productEnabled").checked;

  if (!heading || !subheading || !description || !faqs) {
    showToast("Complete all required product fields.");
    return;
  }

  const productData = {
    id: editing.productId || generateId("product"),
    heading,
    subheading,
    description,
    faqs,
    bannerName,
    journeyId,
    cta: {
      text: ctaText,
      color: ctaColor,
      icon: ctaIcon,
    },
    enabled,
  };

  if (editing.productId) {
    state.products = state.products.map((product) =>
      product.id === editing.productId ? productData : product
    );
    showToast("Product updated.");
  } else {
    state.products.unshift(productData);
    showToast("Product added.");
  }

  saveState();
  renderProductList();
  resetProductForm();
}

function renderProductList() {
  if (!state.products.length) {
    productList.innerHTML =
      '<p class="empty">No products added yet. Add one to see tiles.</p>';
    return;
  }

  productList.innerHTML = state.products
    .map((product) => {
      const journeyName = state.journeys.find(
        (journey) => journey.id === product.journeyId
      )?.name;
      const statusClass = product.enabled ? "enabled" : "disabled";
      const statusText = product.enabled ? "Enabled" : "Disabled";
      return `<div class="card product-tile">
        <div>
          <h4>${escapeHtml(product.heading)}</h4>
          <p class="muted">${escapeHtml(product.subheading)}</p>
        </div>
        <p>${escapeHtml(product.description)}</p>
        <p class="muted">FAQs: ${escapeHtml(
          product.faqs.split("\n")[0] || "No FAQs yet"
        )}</p>
        <div class="badge">Journey: ${escapeHtml(journeyName || "None")}</div>
        <div class="badge">Banner: ${escapeHtml(
          product.bannerName || "Not uploaded"
        )}</div>
        <div class="tile-footer">
          <span class="status ${statusClass}">${statusText}</span>
          <div class="actions">
            <button class="link" data-action="edit-product" data-id="${
              product.id
            }">Edit</button>
            <button class="link" data-action="toggle-product" data-id="${
              product.id
            }">${product.enabled ? "Disable" : "Enable"}</button>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

function handleProductListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const productId = button.dataset.id;
  const action = button.dataset.action;
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  if (action === "edit-product") {
    editing.productId = product.id;
    document.getElementById("productId").value = product.id;
    document.getElementById("productHeading").value = product.heading;
    document.getElementById("productSubheading").value = product.subheading;
    document.getElementById("productDescription").value = product.description;
    document.getElementById("productFaqs").value = product.faqs;
    document.getElementById("productJourney").value = product.journeyId || "";
    document.getElementById("productCtaText").value = product.cta.text;
    document.getElementById("productCtaColor").value = product.cta.color;
    document.getElementById("productCtaIcon").value = product.cta.icon;
    document.getElementById("productEnabled").checked = product.enabled;
    productBannerHint.textContent = product.bannerName
      ? `Current banner: ${product.bannerName}`
      : "Upload a banner image.";
    productBannerHint.dataset.filename = product.bannerName || "";
    updateProductFormMode(true);
    productForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (action === "toggle-product") {
    product.enabled = !product.enabled;
    saveState();
    renderProductList();
  }
}

function resetProductForm() {
  productForm.reset();
  editing.productId = null;
  productBannerHint.textContent = "Upload a banner image.";
  productBannerHint.dataset.filename = "";
  document.getElementById("productEnabled").checked = true;
  document.getElementById("productCtaColor").value = "#0ea5e9";
  updateProductFormMode(false);
}

function updateProductFormMode(isEditing) {
  const submitButton = productForm.querySelector("button[type='submit']");
  submitButton.textContent = isEditing ? "Update product" : "Save product";
}

function handleRmSubmit(event) {
  event.preventDefault();
  const employeeId = document.getElementById("rmEmployeeId").value.trim();
  const name = document.getElementById("rmName").value.trim();
  const email = document.getElementById("rmEmail").value.trim();
  const mobile = document.getElementById("rmMobile").value.trim();
  const department = document.getElementById("rmDepartment").value.trim();
  const enabled = document.getElementById("rmEnabled").checked;

  if (!employeeId || !name || !email || !mobile) {
    showToast("Add Employee ID, name, email, and mobile.");
    return;
  }

  const rmData = {
    id: editing.rmId || generateId("rm"),
    employeeId,
    name,
    email,
    mobile,
    department,
    enabled,
  };

  if (editing.rmId) {
    state.rms = state.rms.map((rm) => (rm.id === editing.rmId ? rmData : rm));
    showToast("RM updated.");
  } else {
    state.rms.unshift(rmData);
    showToast("RM added.");
  }

  saveState();
  renderRmList();
  resetRmForm();
}

function renderRmList() {
  if (!state.rms.length) {
    rmList.innerHTML =
      '<p class="empty">No RMs onboarded yet. Add one to see the list.</p>';
    return;
  }

  const rows = state.rms
    .map((rm) => {
      const statusClass = rm.enabled ? "enabled" : "disabled";
      const statusText = rm.enabled ? "Enabled" : "Disabled";
      return `<tr>
        <td>${escapeHtml(rm.employeeId)}</td>
        <td>${escapeHtml(rm.name)}</td>
        <td>${escapeHtml(rm.email)}</td>
        <td>${escapeHtml(rm.mobile)}</td>
        <td>${escapeHtml(rm.department || "N/A")}</td>
        <td><span class="status ${statusClass}">${statusText}</span></td>
        <td>
          <button class="link" data-action="edit-rm" data-id="${rm.id}">Edit</button>
          <button class="link" data-action="toggle-rm" data-id="${rm.id}">
            ${rm.enabled ? "Disable" : "Enable"}
          </button>
        </td>
      </tr>`;
    })
    .join("");

  rmList.innerHTML = `<table>
    <thead>
      <tr>
        <th>Employee ID</th>
        <th>Name</th>
        <th>Email</th>
        <th>Mobile</th>
        <th>Department</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function handleRmListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const rmId = button.dataset.id;
  const action = button.dataset.action;
  const rm = state.rms.find((item) => item.id === rmId);
  if (!rm) return;

  if (action === "edit-rm") {
    editing.rmId = rm.id;
    document.getElementById("rmId").value = rm.id;
    document.getElementById("rmEmployeeId").value = rm.employeeId;
    document.getElementById("rmName").value = rm.name;
    document.getElementById("rmEmail").value = rm.email;
    document.getElementById("rmMobile").value = rm.mobile;
    document.getElementById("rmDepartment").value = rm.department || "";
    document.getElementById("rmEnabled").checked = rm.enabled;
    updateRmFormMode(true);
    rmForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (action === "toggle-rm") {
    rm.enabled = !rm.enabled;
    saveState();
    renderRmList();
  }
}

function resetRmForm() {
  rmForm.reset();
  document.getElementById("rmEnabled").checked = true;
  editing.rmId = null;
  updateRmFormMode(false);
}

function updateRmFormMode(isEditing) {
  const submitButton = rmForm.querySelector("button[type='submit']");
  submitButton.textContent = isEditing ? "Update RM" : "Save RM";
}

function handleCsvImport() {
  if (!rmCsv.files || !rmCsv.files[0]) {
    showToast("Select a CSV file to import.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const rows = parseCsv(reader.result);
    if (!rows.length) {
      showToast("CSV file is empty.");
      return;
    }
    const headers = rows.shift().map((header) => normalizeHeader(header));
    const imported = [];
    rows.forEach((row) => {
      const record = {};
      headers.forEach((header, index) => {
        record[header] = row[index] ? row[index].trim() : "";
      });
      const rmData = {
        id: generateId("rm"),
        employeeId:
          record.employeeid || record.employee || record.empid || "",
        name: record.name || "",
        email: record.email || "",
        mobile: record.mobile || record.phone || "",
        department: record.department || record.team || "",
        enabled: true,
      };
      if (rmData.employeeId && rmData.name && rmData.email && rmData.mobile) {
        imported.push(rmData);
      }
    });

    if (!imported.length) {
      showToast("No valid RM rows found in CSV.");
      return;
    }

    state.rms = imported.concat(state.rms);
    saveState();
    renderRmList();
    showToast(`Imported ${imported.length} RMs.`);
    rmCsv.value = "";
  };
  reader.readAsText(rmCsv.files[0]);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      row.push(current);
      current = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      row.push(current);
      if (row.some((value) => value.trim() !== "")) {
        rows.push(row.map((value) => value.trim()));
      }
      row = [];
      current = "";
    } else {
      current += char;
    }
  }

  if (current.length || row.length) {
    row.push(current);
    if (row.some((value) => value.trim() !== "")) {
      rows.push(row.map((value) => value.trim()));
    }
  }
  return rows;
}

function normalizeHeader(header) {
  return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getSelectedOptions(selectId) {
  const select = document.getElementById(selectId);
  return Array.from(select.selectedOptions).map((option) => option.value);
}

function setSelectedOptions(selectId, values) {
  const select = document.getElementById(selectId);
  Array.from(select.options).forEach((option) => {
    option.selected = values.includes(option.value);
  });
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
