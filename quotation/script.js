
/* ==============================
   HELPER FUNCTIONS
============================== */

const $ = id => document.getElementById(id);

const money = n =>
  (Number(n) || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const num = value =>
  Math.max(0, Number(value) || 0);

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

function dateFmt(value) {
  if (!value) return "";

  const [year, month, day] = value.split("-");

  return `${day}/${month}/${year}`;
}

/* ==============================
   PRODUCT DATA
============================== */

let nextId = 2;

let catalog = [
  {
    id: 1,
    description: "UF Memron",
    basic: 900,
    discount: 0,
    service: "Service charge / Labour"
  }
];

let quoteItems = [
  {
    id: 1,
    catalogId: 1,
    description: "UF Memron",
    qty: 1,
    basic: 900,
    discount: 0,
    service: "Service charge / Labour"
  }
];

let editingCatalogId = null;

/* ==============================
   PRODUCT ENTRY
============================== */

function entryValues() {
  const basic = num($("itemBasic").value);

  const discount = Math.min(
    basic,
    num($("itemDiscount").value)
  );

  return {
    description: $("itemName").value.trim(),

    qty: Math.max(
      1,
      Math.floor(num($("itemQty").value) || 1)
    ),

    basic,
    discount,

    service: $("itemService").value.trim()
  };
}

function updateOffer() {
  const value = entryValues();

  $("itemOffer").value = money(
    Math.max(0, value.basic - value.discount)
  );
}

function clearEntry() {
  editingCatalogId = null;

  $("itemName").value = "";
  $("itemQty").value = "1";
  $("itemBasic").value = "";
  $("itemDiscount").value = "0";
  $("itemOffer").value = "0.00";
  $("itemService").value = "";

  $("saveItem").textContent = "+ Save Item";
}

function loadEntry(item) {
  editingCatalogId = item.id;

  $("itemName").value = item.description;
  $("itemQty").value = item.qty || 1;
  $("itemBasic").value = item.basic;
  $("itemDiscount").value = item.discount;
  $("itemService").value = item.service || "";

  updateOffer();

  $("saveItem").textContent = "Update Saved Item";

  $("itemName").focus();
}

/* ==============================
   DISPLAY SAVED PRODUCTS
============================== */

function renderCatalog() {
  const box = $("savedItems");

  if (!catalog.length) {
    box.innerHTML = `
      <p class="empty-state">
        No saved items yet. Enter an item above and click Save Item.
      </p>
    `;

    return;
  }

  box.innerHTML = catalog.map(item => {
    const inQuote = quoteItems.some(
      q => q.catalogId === item.id
    );

    return `
      <div class="saved-item">

        <span class="saved-name">
          ${esc(item.description)}
        </span>

        <div class="saved-actions">

          <button
            type="button"
            class="tiny"
            data-action="add"
            data-id="${item.id}">
            ${inQuote ? "Added" : "Add"}
          </button>

          <button
            type="button"
            class="tiny secondary"
            data-action="edit"
            data-id="${item.id}">
            Edit
          </button>

          <button
            type="button"
            class="tiny danger"
            data-action="remove"
            data-id="${item.id}">
            Remove
          </button>

        </div>
      </div>
    `;
  }).join("");
}

/* ==============================
   DISPLAY QUOTATION ITEMS
============================== */

function renderQuoteItems() {
  const box = $("itemsForm");

  if (!quoteItems.length) {
    box.innerHTML = `
      <p class="empty-state">
        No items in this quotation.
        Click Add beside a saved item.
      </p>
    `;

    return;
  }

  box.innerHTML = quoteItems.map((item, index) => `
    <div class="quote-item" data-id="${item.id}">

      <div class="quote-item-info">

        <b>
          ${index + 1}. ${esc(item.description)}
        </b>

        <small>
          Basic: ₹${money(item.basic)}
          · Discount: ₹${money(item.discount)}
          · Offer/unit: ₹${money(
            Math.max(0, item.basic - item.discount)
          )}
        </small>

      </div>

      <label class="quote-qty">
        Qty

        <input
          type="number"
          min="1"
          step="1"
          value="${item.qty}"
          data-qty-id="${item.id}">
      </label>

      <button
        type="button"
        class="tiny danger"
        data-remove-quote="${item.id}">
        Remove
      </button>

    </div>
  `).join("");
}

/* ==============================
   CALCULATE TOTALS AND PREVIEW
============================== */

function calculate() {
  let basic = 0;
  let discount = 0;
  let grand = 0;

  quoteItems.forEach(item => {
    const qty = num(item.qty);

    const itemBasic = num(item.basic) * qty;

    const itemDiscount =
      Math.min(
        num(item.basic),
        num(item.discount)
      ) * qty;

    basic += itemBasic;
    discount += itemDiscount;

    grand +=
      (num(item.basic) -
      Math.min(num(item.basic), num(item.discount))) * qty;
  });

  /* Form totals */

  $("basicTotal").textContent = "₹" + money(basic);

  $("itemDiscountTotal").textContent =
    "₹" + money(discount);

  $("grandTotal").textContent = "₹" + money(grand);

  /* Customer details */

  $("pCustomer").textContent = $("customer").value;

  $("pQuoteNo").textContent = $("quoteNo").value;

  $("pDate").textContent = dateFmt(
    $("quoteDate").value
  );

  $("pSubject").textContent = $("subject").value;

  $("pTerms").textContent = $("terms").value;

  /* Quotation table */

  $("pItems").innerHTML = quoteItems.map((item, index) => {
    const offer = Math.max(
      0,
      num(item.basic) -
      Math.min(num(item.basic), num(item.discount))
    );

    return `
      <tr>

        <td>${index + 1}</td>

        <td>
          ${esc(item.description)}

          ${
            item.service
              ? `<div class="service-note">
                   ${esc(item.service)}
                 </div>`
              : ""
          }
        </td>

        <td>${item.qty}</td>

        <td>
          ${money(num(item.basic) * num(item.qty))}
        </td>

        <td>
          ${money(offer * num(item.qty))}
        </td>

      </tr>
    `;
  }).join("");

  $("pGrand").textContent = money(grand);
}

/* ==============================
   REFRESH EVERYTHING
============================== */

function refresh() {
  renderCatalog();
  renderQuoteItems();
  calculate();
}

/* ==============================
   UPDATE OFFER WHILE TYPING
============================== */

[
  "itemName",
  "itemQty",
  "itemBasic",
  "itemDiscount",
  "itemService"
].forEach(id => {
  $(id).addEventListener("input", updateOffer);
});

/* ==============================
   SAVE PRODUCT
============================== */

$("saveItem").addEventListener("click", () => {
  const value = entryValues();

  if (!value.description) {
    alert("Please enter the item name.");
    $("itemName").focus();
    return;
  }

  if (value.basic <= 0) {
    alert("Please enter a basic price greater than zero.");
    $("itemBasic").focus();
    return;
  }

  if (editingCatalogId !== null) {
    const index = catalog.findIndex(
      item => item.id === editingCatalogId
    );

    if (index >= 0) {
      catalog[index] = {
        ...catalog[index],
        ...value
      };
    }

    quoteItems = quoteItems.map(item =>
      item.catalogId === editingCatalogId
        ? { ...item, ...value }
        : item
    );

  } else {
    catalog.push({
      id: nextId++,
      ...value
    });
  }

  clearEntry();
  refresh();
});

/* ==============================
   ADD NEW ITEM TO QUOTATION
============================== */

$("addItem").addEventListener("click", () => {
  const value = entryValues();

  if (!value.description) {
    alert(
      "Enter an item name, or select Add from Saved items."
    );

    $("itemName").focus();
    return;
  }

  if (value.basic <= 0) {
    alert("Please enter a basic price greater than zero.");
    $("itemBasic").focus();
    return;
  }

  const id = nextId++;

  const saved = {
    id,
    ...value
  };

  catalog.push(saved);

  quoteItems.push({
    ...saved,
    catalogId: id
  });

  clearEntry();
  refresh();
});

/* ==============================
   CLEAR PRODUCT ENTRY
============================== */

$("clearEntry").addEventListener("click", clearEntry);

/* ==============================
   SAVED PRODUCT ACTIONS
============================== */

$("savedItems").addEventListener("click", event => {
  const btn = event.target.closest("button[data-action]");

  if (!btn) return;

  const id = Number(btn.dataset.id);

  const action = btn.dataset.action;

  const item = catalog.find(
    product => product.id === id
  );

  if (!item) return;

  if (action === "add") {
    if (!quoteItems.some(q => q.catalogId === id)) {
      quoteItems.push({
        ...item,
        catalogId: id,
        qty: 1
      });
    }

  } else if (action === "edit") {
    loadEntry(item);
    return;

  } else if (action === "remove") {
    catalog = catalog.filter(
      product => product.id !== id
    );

    quoteItems = quoteItems.filter(
      product => product.catalogId !== id
    );

    if (editingCatalogId === id) {
      clearEntry();
    }
  }

  refresh();
});

/* ==============================
   CHANGE ITEM QUANTITY
============================== */

$("itemsForm").addEventListener("input", event => {
  const field = event.target.closest("[data-qty-id]");

  if (!field) return;

  const id = Number(field.dataset.qtyId);

  const item = quoteItems.find(
    product => product.id === id
  );

  if (!item) return;

  item.qty = Math.max(
    1,
    Math.floor(num(field.value) || 1)
  );

  calculate();

  const small = field
    .closest(".quote-item")
    .querySelector("small");

  if (small) {
    small.textContent =
      `Basic: ₹${money(item.basic)} · ` +
      `Discount: ₹${money(item.discount)} · ` +
      `Offer/unit: ₹${money(
        Math.max(0, item.basic - item.discount)
      )}`;
  }
});

$("itemsForm").addEventListener("change", event => {
  const field = event.target.closest("[data-qty-id]");

  if (!field) return;

  const id = Number(field.dataset.qtyId);

  const item = quoteItems.find(
    product => product.id === id
  );

  if (!item) return;

  field.value = item.qty;

  renderCatalog();
  calculate();
});

/* ==============================
   REMOVE ITEM FROM QUOTATION
============================== */

$("itemsForm").addEventListener("click", event => {
  const btn = event.target.closest("[data-remove-quote]");

  if (!btn) return;

  const id = Number(btn.dataset.removeQuote);

  quoteItems = quoteItems.filter(
    item => item.id !== id
  );

  refresh();
});

/* ==============================
   UPDATE PREVIEW WHEN FORM CHANGES
============================== */

document.querySelectorAll(
  ".form-panel input:not(#itemName):not(#itemQty):not(#itemBasic):not(#itemDiscount):not(#itemService), .form-panel textarea"
).forEach(element => {
  element.addEventListener("input", calculate);
});

/* ==============================
   DOWNLOAD QUOTATION AS PDF
   SAME METHOD AS CONTRACT PAGE
============================== */

$("download").onclick = function () {

  if (!window.html2pdf) {
    alert("PDF library not loaded. Please check your internet connection.");
    return;
  }

  calculate();

  var w = $("paper");
  var old = w.style.transform;

  w.style.transform = "none";

  html2pdf().set({
    margin: 0,
    filename: "Quotation.pdf",

    image: {
      type: "jpeg",
      quality: 0.98
    },

    html2canvas: {
      scale: 2,
      useCORS: true
    },

    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait"
    }

  })
  .from($("paper"))
  .save()
  .then(function () {
    w.style.transform = old;
  })
  .catch(function (error) {
    w.style.transform = old;
    console.error("PDF Error:", error);
    alert("PDF download failed. Please try again.");
  });

};

/* ==============================
   RESET QUOTATION
============================== */

$("reset").addEventListener("click", () => {
  if (!confirm("Reset this quotation? Saved products will remain available.")) {
    return;
  }

  quoteItems = [];

  $("customer").value = "";
  $("quoteNo").value = "";

  $("quoteDate").value =
    new Date().toISOString().slice(0, 10);

  $("subject").value = "";

  $("terms").value = "100 % payment against order";

  clearEntry();
  refresh();
});

/* ==============================
   INITIAL LOAD
============================== */

refresh();
