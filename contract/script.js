const $ = id => document.getElementById(id);
const money = n => (Number(n)||0).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const num = v => Math.max(0, Number(v)||0);
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function dateFmt(v){if(!v)return "";const [y,m,d]=v.split("-");return `${d}/${m}/${y}`;}
let nextId=2;
let catalog=[{id:1,description:"UF Memron",basic:900,discount:0,service:"Service charge / Labour"}];
let quoteItems=[{id:1,catalogId:1,description:"UF Memron",qty:1,basic:900,discount:0,service:"Service charge / Labour"}];
let editingCatalogId=null;
function entryValues(){const basic=num($("itemBasic").value),discount=Math.min(basic,num($("itemDiscount").value));return {description:$("itemName").value.trim(),qty:Math.max(1,Math.floor(num($("itemQty").value)||1)),basic,discount,service:$("itemService").value.trim()};}
function updateOffer(){const v=entryValues();$("itemOffer").value=money(Math.max(0,v.basic-v.discount));}
function clearEntry(){editingCatalogId=null;$("itemName").value="";$("itemQty").value="1";$("itemBasic").value="";$("itemDiscount").value="0";$("itemOffer").value="0.00";$("itemService").value="";$("saveItem").textContent="+ Save Item";}
function loadEntry(item){editingCatalogId=item.id;$("itemName").value=item.description;$("itemQty").value=item.qty||1;$("itemBasic").value=item.basic;$("itemDiscount").value=item.discount;$("itemService").value=item.service||"";updateOffer();$("saveItem").textContent="Update Saved Item";$("itemName").focus();}
function renderCatalog(){const box=$("savedItems");if(!catalog.length){box.innerHTML='<p class="empty-state">No saved items yet. Enter an item above and click Save Item.</p>';return;}box.innerHTML=catalog.map(item=>{const inQuote=quoteItems.some(q=>q.catalogId===item.id);return `<div class="saved-item"><span class="saved-name">${esc(item.description)}</span><div class="saved-actions"><button type="button" class="tiny" data-action="add" data-id="${item.id}">${inQuote?"Added":"Add"}</button><button type="button" class="tiny secondary" data-action="edit" data-id="${item.id}">Edit</button><button type="button" class="tiny danger" data-action="remove" data-id="${item.id}">Remove</button></div></div>`;}).join("");}
function renderQuoteItems(){
 const box=$("itemsForm");
 if(!quoteItems.length){box.innerHTML='<p class="empty-state">No items in this quotation. Click Add beside a saved item.</p>';return;}
 box.innerHTML=quoteItems.map((item,i)=>`<div class="quote-item" data-id="${item.id}">
   <div class="quote-item-info"><b>${i+1}. ${esc(item.description)}</b><small>Basic: ₹${money(item.basic)} · Discount: ₹${money(item.discount)} · Offer/unit: ₹${money(Math.max(0,item.basic-item.discount))}</small></div>
   <label class="quote-qty">Qty<input type="number" min="1" step="1" value="${item.qty}" data-qty-id="${item.id}"></label>
   <button type="button" class="tiny danger" data-remove-quote="${item.id}">Remove</button>
  </div>`).join("");
}
function calculate(){let basic=0,discount=0,grand=0;quoteItems.forEach(item=>{const qty=num(item.qty),b=num(item.basic)*qty,d=Math.min(num(item.basic),num(item.discount))*qty;basic+=b;discount+=d;grand+=(num(item.basic)-Math.min(num(item.basic),num(item.discount)))*qty;});$("basicTotal").textContent="₹"+money(basic);$("itemDiscountTotal").textContent="₹"+money(discount);$("grandTotal").textContent="₹"+money(grand);$("pCustomer").textContent=$("customer").value;$("pQuoteNo").textContent=$("quoteNo").value;$("pDate").textContent=dateFmt($("quoteDate").value);$("pSubject").textContent=$("subject").value;$("pTerms").textContent=$("terms").value;$("pItems").innerHTML=quoteItems.map((item,i)=>{const offer=Math.max(0,num(item.basic)-Math.min(num(item.basic),num(item.discount)));return `<tr><td>${i+1}</td><td style="text-align:left">${esc(item.description)}${item.service?`<div class="service-note">${esc(item.service)}</div>`:""}</td><td>${item.qty}</td><td>${money(num(item.basic)*num(item.qty))}</td><td>${money(offer*num(item.qty))}</td></tr>`;}).join("");$("pGrand").textContent=money(grand);}
function refresh(){renderCatalog();renderQuoteItems();calculate();}
["itemName","itemQty","itemBasic","itemDiscount","itemService"].forEach(id=>$(id).addEventListener("input",updateOffer));
$("saveItem").addEventListener("click",()=>{const value=entryValues();if(!value.description){alert("Please enter the item name.");$("itemName").focus();return;}if(value.basic<=0){alert("Please enter a basic price greater than zero.");$("itemBasic").focus();return;}if(editingCatalogId!==null){const idx=catalog.findIndex(x=>x.id===editingCatalogId);if(idx>=0)catalog[idx]={...catalog[idx],...value};quoteItems=quoteItems.map(q=>q.catalogId===editingCatalogId?{...q,...value}:q);}else{catalog.push({id:nextId++,...value});}clearEntry();refresh();});
$("addItem").addEventListener("click",()=>{const value=entryValues();if(!value.description){alert("Enter an item name, or select Add from Saved items.");$("itemName").focus();return;}if(value.basic<=0){alert("Please enter a basic price greater than zero.");$("itemBasic").focus();return;}const id=nextId++,saved={id,...value};catalog.push(saved);quoteItems.push({...saved,catalogId:id});clearEntry();refresh();});
$("clearEntry").addEventListener("click",clearEntry);
$("savedItems").addEventListener("click",e=>{const btn=e.target.closest("button[data-action]");if(!btn)return;const id=Number(btn.dataset.id),action=btn.dataset.action,item=catalog.find(x=>x.id===id);if(!item)return;if(action==="add"){if(!quoteItems.some(q=>q.catalogId===id))quoteItems.push({...item,catalogId:id,qty:1});}else if(action==="edit"){loadEntry(item);return;}else if(action==="remove"){catalog=catalog.filter(x=>x.id!==id);quoteItems=quoteItems.filter(q=>q.catalogId!==id);if(editingCatalogId===id)clearEntry();}refresh();});
$("itemsForm").addEventListener("input",e=>{
 const field=e.target.closest("[data-qty-id]");if(!field)return;
 const id=Number(field.dataset.qtyId),item=quoteItems.find(q=>q.id===id);if(!item)return;
 item.qty=Math.max(1,Math.floor(num(field.value)||1));
 calculate();
 const small=field.closest(".quote-item").querySelector("small");
 if(small)small.textContent=`Basic: ₹${money(item.basic)} · Discount: ₹${money(item.discount)} · Offer/unit: ₹${money(Math.max(0,item.basic-item.discount))}`;
});
$("itemsForm").addEventListener("change",e=>{
 const field=e.target.closest("[data-qty-id]");if(!field)return;
 const id=Number(field.dataset.qtyId),item=quoteItems.find(q=>q.id===id);if(!item)return;
 field.value=item.qty;renderCatalog();calculate();
});
$("itemsForm").addEventListener("click",e=>{const btn=e.target.closest("[data-remove-quote]");if(!btn)return;const id=Number(btn.dataset.removeQuote);quoteItems=quoteItems.filter(q=>q.id!==id);refresh();});
document.querySelectorAll(".form-panel input:not(#itemName):not(#itemQty):not(#itemBasic):not(#itemDiscount):not(#itemService),.form-panel textarea").forEach(el=>el.addEventListener("input",calculate));
$("download").onclick=()=>window.print();
$("reset").onclick=()=>{if(!confirm("Reset this quotation? Saved products will remain available."))return;quoteItems=[];$("customer").value="";$("quoteNo").value="";$("quoteDate").value=new Date().toISOString().slice(0,10);$("subject").value="";$("terms").value="100 % payment against order";clearEntry();refresh();};
refresh();
