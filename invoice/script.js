
const $ = id => document.getElementById(id);

const num = v => Math.max(0, Number(v) || 0);

const money = n => (Number(n) || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[c]));

const dateFmt = v => {
    if (!v) return "";
    const [y, m, d] = v.split("-");
    return `${d}/${m}/${y}`;
};

let rows = [];
let rowId = 1;


// ADD ITEM ROW

function addRow(data = {}) {

    rows.push({
        id: rowId++,
        description: data.description || "",
        qty: data.qty ?? 1,
        rate: data.rate ?? 0
    });

    renderRows();
    update();
}


// RENDER ITEM ROWS

function renderRows() {

    $("itemEditors").innerHTML = rows.map((r, i) => `
        <div class="item-editor" data-id="${r.id}">

            <div class="item-editor-head">
                <b>Item ${i + 1}</b>
                <button class="remove" type="button" data-remove="${r.id}">
                    Remove
                </button>
            </div>

            <div class="item-grid">

                <label class="full">
                    Description
                    <input
                        data-field="description"
                        value="${esc(r.description)}"
                        placeholder="Spare parts / service / AMC"
                    >
                </label>

                <label>
                    Quantity
                    <input
                        type="number"
                        min="0"
                        step="1"
                        data-field="qty"
                        value="${r.qty}"
                    >
                </label>

                <label>
                    Rate (₹)
                    <input
                        type="number"
                        min="0"
                        step=".01"
                        data-field="rate"
                        value="${r.rate}"
                    >
                </label>

                <label class="full">
                    Amount (₹)
                    <input
                        readonly
                        value="${money(num(r.qty) * num(r.rate))}"
                    >
                </label>

            </div>

        </div>
    `).join("");
}


// AMOUNT IN WORDS - INDIAN FORMAT

function wordsIndian(value) {

    let n = Math.round(value);

    if (!n) return "Rupees Zero Only";

    const ones = [
        "", "One", "Two", "Three", "Four", "Five",
        "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen",
        "Fifteen", "Sixteen", "Seventeen", "Eighteen",
        "Nineteen"
    ];

    const tens = [
        "", "", "Twenty", "Thirty", "Forty",
        "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    function under1000(x) {

        let s = "";

        if (x >= 100) {
            s += ones[Math.floor(x / 100)] + " Hundred";
            x %= 100;

            if (x) s += " ";
        }

        if (x >= 20) {
            s += tens[Math.floor(x / 10)];

            if (x % 10) {
                s += " " + ones[x % 10];
            }

        } else if (x) {
            s += ones[x];
        }

        return s;
    }

    let parts = [];

    const units = [
        ["Crore", 10000000],
        ["Lakh", 100000],
        ["Thousand", 1000],
        ["", 1]
    ];

    for (const [name, unit] of units) {

        if (n >= unit) {

            let q = Math.floor(n / unit);

            parts.push(
                under1000(q) + (name ? " " + name : "")
            );

            n %= unit;
        }
    }

    return "Rupees " + parts.join(" ") + " Only";
}


// UPDATE LIVE INVOICE PREVIEW

function update() {

    let subtotal = rows.reduce(
        (s, r) => s + num(r.qty) * num(r.rate),
        0
    );

    let labour = num($("labour").value);

    let grand = subtotal + labour;


    // FORM TOTALS

    $("formSubtotal").textContent = "₹" + money(subtotal);
    $("formLabour").textContent = "₹" + money(labour);
    $("formGrand").textContent = "₹" + money(grand);
    $("formWords").textContent = wordsIndian(grand);


    // BUSINESS DETAILS

    $("pBusinessName").textContent = $("businessName").value;
    $("pBusinessAddress").textContent = $("businessAddress").value;
    $("pBusinessMobile").textContent = $("businessMobile").value;
    $("pBusinessServices").textContent = $("businessServices").value;


    // CUSTOMER DETAILS

    $("pCustomerName").textContent = $("customerName").value;
    $("pCustomerAddress").textContent = $("customerAddress").value;
    $("pCustomerPhone").textContent = $("customerPhone").value;
    $("pInvoiceNo").textContent = $("invoiceNo").value;


    // INVOICE DETAILS

    $("pInvoiceDate").textContent = dateFmt($("invoiceDate").value);
    $("pRoModel").textContent = $("roModel").value;


    // BILL TYPE

    $("pBillType").textContent = [
        $("typeParts").checked ? "Parts/Service" : "",
        $("typeAMC").checked ? "AMC Contract" : ""
    ].filter(Boolean).join(" / ");


    // ITEM TABLE

    $("pRows").innerHTML = rows.map((r, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${esc(r.description)}</td>
            <td>${r.qty}</td>
            <td>${money(r.rate)}</td>
            <td>${money(num(r.qty) * num(r.rate))}</td>
        </tr>
    `).join("");


    // INVOICE TOTALS

    $("pSubtotal").textContent = money(subtotal);
    $("pLabour").textContent = money(labour);
    $("pGrand").textContent = money(grand);
    $("pWords").textContent = wordsIndian(grand);


    // PAYMENT DETAILS

    $("pPaymentMode").textContent = $("paymentMode").value;
    $("pPaymentRef").textContent = $("paymentRef").value;
    $("pBankDetails").textContent = $("bankDetails").value;
    $("pPaymentDate").textContent = dateFmt($("paymentDate").value);


    // TERMS AND SIGNATURES

    $("pTerms").textContent = $("terms").value;
    $("pPaymentTerms").textContent = $("paymentTerms").value;

    $("pCustomerSignLabel").textContent = $("customerSignLabel").value;

    $("pAuthorisedSignLabel").textContent = $("authorisedSignLabel").value;

    $("pSignBusiness").textContent = $("businessName").value;
}


// ITEM INPUT EVENT

$("itemEditors").addEventListener("input", e => {

    const card = e.target.closest(".item-editor");

    if (!card) return;

    const r = rows.find(
        x => x.id === Number(card.dataset.id)
    );

    if (!r) return;

    const f = e.target.dataset.field;

    if (!f) return;

    r[f] = f === "description"
        ? e.target.value
        : num(e.target.value);

    const amount = card.querySelector('input[readonly]');

    if (amount) {
        amount.value = money(num(r.qty) * num(r.rate));
    }

    update();
});


// REMOVE ITEM ROW

$("itemEditors").addEventListener("click", e => {

    const b = e.target.closest("[data-remove]");

    if (!b) return;

    rows = rows.filter(
        r => r.id !== Number(b.dataset.remove)
    );

    renderRows();
    update();
});


// ADD ROW BUTTON

$("addRow").onclick = () => addRow();


// UPDATE FORM INPUTS

document.querySelectorAll(
    ".form-panel input:not([data-field]), .form-panel textarea, .form-panel select"
).forEach(el => {

    el.addEventListener("input", update);
    el.addEventListener("change", update);

});


// DIRECT PDF DOWNLOAD - SAME METHOD AS CONTRACT PAGE

// $("printBtn").onclick = function () {

//     if (!window.html2pdf) {

//         alert("PDF library not loaded. Please check your internet connection.");

//         return;
//     }

//     const invoice = $("invoice");

//     const options = {

//         margin: 0,

//         filename: "Parth-Aquaguard-Invoice.pdf",

//         image: {
//             type: "jpeg",
//             quality: 0.98
//         },

//         html2canvas: {
//             scale: 2,
//             useCORS: true,
//             logging: false,
//             backgroundColor: "#ffffff",
//             scrollX: 0,
//             scrollY: 0
//         },

//         jsPDF: {
//             unit: "mm",
//             format: "a4",
//             orientation: "portrait"
//         },

//         pagebreak: {
//             mode: ["avoid-all", "css", "legacy"]
//         }

//     };

//     html2pdf()
//         .set(options)
//         .from(invoice)
//         .save()
//         .catch(function (error) {

//             console.error("PDF Download Error:", error);

//             alert("Unable to download PDF. Please try again.");

//         });

// };


/* PDF DOWNLOAD - EXACT CONTRACT PAGE METHOD */

$("printBtn").onclick = function () {

    if (!window.html2pdf) {
        alert("PDF library not loaded. Please check your internet connection.");
        return;
    }

    var w = $("invoice");
    var old = w.style.transform;

    w.style.transform = "none";

    html2pdf().set({
        margin: 0,
        filename: "Invoice.pdf",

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
    .from($("invoice"))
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


// RESET FORM

$("resetBtn").onclick = () => {

    if (!confirm("Clear all invoice details and item rows?")) {
        return;
    }

    rows = [];
    rowId = 1;

    renderRows();


    document.querySelectorAll(
        ".form-panel input:not([type=checkbox]), .form-panel textarea"
    ).forEach(el => {

        if (el.id === "businessName") {
            el.value = "PARTH AQUAGUARD SERVICE";
        }

        else if (el.id === "businessMobile") {
            el.value = "(M) 98256 95056";
        }

        else if (el.id === "businessAddress") {
            el.value = "Plot No. 29, Jagdamba Park, Nr. Santram Society, Gopi-Akshar Farm Road, Anand.";
        }

        else if (el.id === "businessServices") {
            el.value = "Service: Electronic R.O. Water Purification Systems";
        }

        else if (el.id === "labour") {
            el.value = "0";
        }

        else {
            el.value = "";
        }

    });


    $("typeParts").checked = true;
    $("typeAMC").checked = false;

    $("paymentMode").value = "";

    update();
};


// SET DEFAULT DATES

$("invoiceDate").value = new Date().toISOString().slice(0, 10);

$("paymentDate").value = new Date().toISOString().slice(0, 10);


// INITIAL UPDATE

update();
