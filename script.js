(function () {
  "use strict";

  /* ---------- Hash Navigation ---------- */
  var ROUTES = [
    "home",
    "about-me",
    "learning",
    "learning-html-css",
    "learning-javascript",
    "learning-node-express",
    "learning-react",
    "assignments",
    "assignments-evaluation-1",
    "assignments-evaluation-2",
    "assignments-evaluation-3",
    "skills",
    "projects",
    "contact"
  ];

  function showRoute() {
    var raw = (window.location.hash || "").replace(/^#/, "").trim();
    var active = ROUTES.indexOf(raw) >= 0 ? raw : "home";

    ROUTES.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) {
        section.classList.toggle("on", id === active);
      }
    });

    var navTarget =
      active.indexOf("learning-") === 0
        ? "learning"
        : active.indexOf("assignments-") === 0
        ? "assignments"
        : active;

    document.querySelectorAll("#nav a").forEach(function (link) {
      link.classList.toggle("on", link.getAttribute("href") === "#" + navTarget);
    });

    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", showRoute);
  showRoute();

  /* ---------- Safe Syntax Highlighting & Copy Buttons ---------- */
  var JS_KEYWORDS = new Set([
    "const", "let", "var", "function", "return", "if", "else", "for", "while",
    "switch", "case", "break", "default", "async", "await", "try", "catch",
    "new", "import", "export", "from", "true", "false", "null", "undefined",
    "typeof", "require", "module", "exports"
  ]);

  var SQL_KEYWORDS = new Set([
    "CREATE", "DATABASE", "TABLE", "USE", "INT", "AUTO_INCREMENT", "PRIMARY",
    "KEY", "VARCHAR", "DATE", "NOT", "NULL", "INSERT", "INTO", "VALUES",
    "SELECT", "FROM", "WHERE", "UPDATE", "SET", "DELETE", "ORDER", "BY",
    "DESC", "ASC", "LIKE", "OR", "AND"
  ]);

  function appendTok(parent, text, cls) {
    if (!text) return;
    var span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = text;
    parent.appendChild(span);
  }

  function highlightLine(line, lang) {
    var frag = document.createDocumentFragment();
    if (!line.length) {
      frag.appendChild(document.createTextNode(" "));
      return frag;
    }

    var regex;
    var lastIndex = 0;
    var match;

    if (lang === "html") {
      regex = /(<!--[\s\S]*?-->|<\/?[A-Za-z0-9-]+|\/?>|[A-Za-z-:]+=(?:"[^"]*"|'[^']*')|"[^"]*"|'[^']*')/g;
      while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) appendTok(frag, line.slice(lastIndex, match.index), "tok-plain");
        var p = match[0];
        if (p.indexOf("<!--") === 0) {
          appendTok(frag, p, "tok-comment");
        } else if (p.charAt(0) === "<" || p === ">" || p === "/>") {
          appendTok(frag, p, "tok-kw");
        } else if (p.indexOf("=") >= 0) {
          var eq = p.indexOf("=");
          appendTok(frag, p.slice(0, eq), "tok-attr");
          appendTok(frag, "=", "tok-plain");
          appendTok(frag, p.slice(eq + 1), "tok-str");
        } else {
          appendTok(frag, p, "tok-str");
        }
        lastIndex = regex.lastIndex;
      }
      if (lastIndex < line.length) appendTok(frag, line.slice(lastIndex), "tok-plain");
      return frag;
    }

    if (lang === "css") {
      regex = /(\/\*[\s\S]*?\*\/|[.#]?[A-Za-z-]+\s*(?=\{|:)|"[^"]*"|'[^']*'|#[0-9a-fA-F]{3,8}|\b\d+(?:px|em|rem|%|s|vh|vw)?\b|[{}();:,])/g;
      while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) appendTok(frag, line.slice(lastIndex, match.index), "tok-plain");
        var c = match[0];
        var tail = line.slice(match.index + c.length).trimStart();
        if (c.indexOf("/*") === 0) {
          appendTok(frag, c, "tok-comment");
        } else if (c.charAt(0) === '"' || c.charAt(0) === "'") {
          appendTok(frag, c, "tok-str");
        } else if (c.charAt(0) === "#") {
          appendTok(frag, c, "tok-attr");
        } else if (/^\d/.test(c)) {
          appendTok(frag, c, "tok-num-css");
        } else if (tail.charAt(0) === ":") {
          appendTok(frag, c, "tok-attr");
        } else if (c.charAt(0) === "." || tail.charAt(0) === "{") {
          appendTok(frag, c, "tok-fn");
        } else {
          appendTok(frag, c, "tok-plain");
        }
        lastIndex = regex.lastIndex;
      }
      if (lastIndex < line.length) appendTok(frag, line.slice(lastIndex), "tok-plain");
      return frag;
    }

    regex =
      lang === "sql"
        ? /(--.*$|'[^']*'|"[^"]*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g
        : /(\/\/.*$|\/\*[\s\S]*?\*\/|`[^`]*`|"[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|<\/?[A-Za-z][A-Za-z0-9]*|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) appendTok(frag, line.slice(lastIndex, match.index), "");
      var t = match[0];
      if (t.indexOf("//") === 0 || t.indexOf("/*") === 0 || (lang === "sql" && t.indexOf("--") === 0)) {
        appendTok(frag, t, "tok-comment");
      } else if (t.charAt(0) === '"' || t.charAt(0) === "'" || t.charAt(0) === "`") {
        appendTok(frag, t, "tok-str");
      } else if (/^\d/.test(t)) {
        appendTok(frag, t, "tok-num");
      } else if (lang === "jsx" && (t.indexOf("<") === 0 || t.indexOf("</") === 0)) {
        appendTok(frag, t, "tok-tag");
      } else if (lang === "sql" && SQL_KEYWORDS.has(t.toUpperCase())) {
        appendTok(frag, t, "tok-kw");
      } else if (lang !== "sql" && JS_KEYWORDS.has(t)) {
        appendTok(frag, t, "tok-kw");
      } else if (line.slice(match.index + t.length).charAt(0) === "(") {
        appendTok(frag, t, "tok-fn");
      } else {
        appendTok(frag, t, "");
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) appendTok(frag, line.slice(lastIndex), "");
    return frag;
  }

  document.querySelectorAll("pre.code code[data-lang]").forEach(function (codeEl) {
    var lang = codeEl.getAttribute("data-lang") || "js";
    var rawCode = codeEl.textContent || "";
    var lines = rawCode.split("\n");
    codeEl.textContent = "";
    lines.forEach(function (line) {
      var row = document.createElement("div");
      row.appendChild(highlightLine(line, lang));
      codeEl.appendChild(row);
    });
  });

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var wrap = btn.closest(".code-wrap");
      var codeEl = wrap ? wrap.querySelector("pre.code code") : null;
      if (!codeEl) return;
      var text = Array.prototype.map
        .call(codeEl.childNodes, function (node) {
          return node.textContent;
        })
        .join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "Copied";
          window.setTimeout(function () {
            btn.textContent = "Copy";
          }, 1600);
        });
      }
    });
  });

  /* ---------- Learning: Voting Eligibility Demo ---------- */
  var voteBtn = document.getElementById("check");
  if (voteBtn) {
    voteBtn.addEventListener("click", function () {
      var age = parseInt(document.getElementById("age").value, 10);
      var nation = document.getElementById("nation").value;
      var out = document.getElementById("vote-out");
      if (isNaN(age) || age < 0 || age > 120) {
        out.textContent = "Enter a valid age.";
        return;
      }
      if (nation !== "Indian") {
        out.textContent = "Voting needs Indian nationality.";
        return;
      }
      out.textContent =
        age >= 18
          ? "Eligible to vote."
          : "Not eligible yet: " + (18 - age) + " year(s) to go.";
    });
  }

  /* ---------- Helpers ---------- */
  function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN");
  }

  function showMsg(el, type, text) {
    if (!el) return;
    el.className = "msg " + (type === "error" ? "msg-error" : "msg-success");
    el.textContent = text;
    el.classList.remove("hidden");
  }

  function hideMsg(el) {
    if (!el) return;
    el.textContent = "";
    el.classList.add("hidden");
  }

  function readStore(key) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeStore(key, data) {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      // Ignore storage errors
    }
  }

  /* ---------- Evaluation 1: Gym Registration Form ---------- */
  var GYM_KEY = "vm_portfolio_gym_registrations_v1";
  var gymForm = document.getElementById("gym-form");
  var gymName = document.getElementById("gym-name");
  var gymAge = document.getElementById("gym-age");
  var gymMembership = document.getElementById("gym-membership");
  var gymPayment = document.getElementById("gym-payment");
  var gymPreview = document.getElementById("gym-preview");
  var gymMessage = document.getElementById("gym-message");
  var gymBody = document.getElementById("gym-table-body");
  var gymReset = document.getElementById("gym-reset");
  var gymRecords = readStore(GYM_KEY);

  function renderGymTable() {
    if (!gymBody) return;
    gymBody.textContent = "";
    if (gymRecords.length === 0) {
      var emptyRow = document.createElement("tr");
      var emptyCell = document.createElement("td");
      emptyCell.colSpan = 7;
      emptyCell.className = "empty";
      emptyCell.textContent = "No registrations submitted yet. Use the form above to add a member.";
      emptyRow.appendChild(emptyCell);
      gymBody.appendChild(emptyRow);
      return;
    }

    gymRecords.forEach(function (reg) {
      var tr = document.createElement("tr");
      var cells = [
        { val: reg.name, cls: "" },
        { val: String(reg.age), cls: "num" },
        { val: reg.membership, cls: "" },
        { val: reg.payment, cls: "" },
        { val: formatINR(reg.baseFee), cls: "num" },
        { val: formatINR(reg.discount), cls: "num" },
        { val: formatINR(reg.total), cls: "num" }
      ];
      cells.forEach(function (c, i) {
        var td = document.createElement("td");
        if (c.cls) td.className = c.cls;
        if (i === 6) {
          td.style.fontWeight = "600";
          td.style.color = "#f05b78";
        }
        td.textContent = c.val;
        tr.appendChild(td);
      });
      gymBody.appendChild(tr);
    });
  }

  function updateGymPreview() {
    if (!gymMembership || !gymPreview) return;
    var plan = gymMembership.value;
    if (!plan) {
      gymPreview.classList.add("hidden");
      return;
    }
    var base = plan === "Monthly" ? 1000 : 10000;
    var disc = base * 0.1;
    var total = base - disc;
    document.getElementById("gym-prev-base").textContent = formatINR(base);
    document.getElementById("gym-prev-disc").textContent = "−" + formatINR(disc);
    document.getElementById("gym-prev-total").textContent = formatINR(total);
    gymPreview.classList.remove("hidden");
  }

  if (gymMembership) gymMembership.addEventListener("change", updateGymPreview);

  if (gymForm) {
    gymForm.addEventListener("submit", function (e) {
      e.preventDefault();
      hideMsg(gymMessage);

      var name = gymName.value.trim();
      var ageStr = gymAge.value.trim();
      var ageNum = Number(ageStr);
      var membership = gymMembership.value;
      var payment = gymPayment.value;

      if (!name || !/^[A-Za-z\s]+$/.test(name)) {
        showMsg(gymMessage, "error", "Please enter a valid member name (alphabets and spaces only).");
        return;
      }
      if (!ageStr || isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum <= 18 || ageNum >= 60) {
        showMsg(gymMessage, "error", "Age must be a whole number greater than 18 and less than 60.");
        return;
      }
      if (!membership) {
        showMsg(gymMessage, "error", "Please select a membership type (Monthly or Yearly).");
        return;
      }
      if (!payment) {
        showMsg(gymMessage, "error", "Please select a payment method (UPI or Cash).");
        return;
      }

      var baseFee = membership === "Monthly" ? 1000 : 10000;
      var discount = baseFee * 0.1;
      var total = baseFee - discount;

      gymRecords.push({
        id: Date.now(),
        name: name,
        age: ageNum,
        membership: membership,
        payment: payment,
        baseFee: baseFee,
        discount: discount,
        total: total
      });
      writeStore(GYM_KEY, gymRecords);
      renderGymTable();
      showMsg(
        gymMessage,
        "success",
        "Registration successful for " + name + "! Total payable after 10% discount: " + formatINR(total) + "."
      );
      gymForm.reset();
      updateGymPreview();
    });
  }

  if (gymReset) {
    gymReset.addEventListener("click", function () {
      if (gymForm) gymForm.reset();
      updateGymPreview();
      hideMsg(gymMessage);
    });
  }

  renderGymTable();

  /* ---------- Evaluation 2: Car Booking Management System ---------- */
  var CAR_KEY = "vm_portfolio_car_bookings_v1";
  var cbId = document.getElementById("cb-id");
  var cbName = document.getElementById("cb-name");
  var cbContact = document.getElementById("cb-contact");
  var cbModel = document.getElementById("cb-model");
  var cbBDate = document.getElementById("cb-bdate");
  var cbPDate = document.getElementById("cb-pdate");
  var cbRDate = document.getElementById("cb-rdate");
  var cbSearch = document.getElementById("cb-search");
  var cbMsg = document.getElementById("cb-message");
  var cbBody = document.getElementById("cb-table-body");
  var carBookings = readStore(CAR_KEY);
  var carFilter = null;

  function getCarForm() {
    return {
      bookingId: cbId.value.trim(),
      customerName: cbName.value.trim(),
      contactNumber: cbContact.value.trim(),
      carModel: cbModel.value.trim(),
      bookingDate: cbBDate.value,
      pickupDate: cbPDate.value,
      returnDate: cbRDate.value
    };
  }

  function setCarForm(b) {
    cbId.value = b.bookingId || "";
    cbName.value = b.customerName || "";
    cbContact.value = b.contactNumber || "";
    cbModel.value = b.carModel || "";
    cbBDate.value = b.bookingDate || "";
    cbPDate.value = b.pickupDate || "";
    cbRDate.value = b.returnDate || "";
  }

  function validateCarForm(f) {
    if (!f.bookingId) return "Booking ID is required.";
    if (!f.customerName) return "Customer Name is required.";
    if (!/^\d{10}$/.test(f.contactNumber)) return "Enter a valid 10-digit Contact Number.";
    if (!f.carModel) return "Car Model is required.";
    if (!f.bookingDate || !f.pickupDate || !f.returnDate) {
      return "Booking Date, Pickup Date, and Return Date are all required.";
    }
    if (f.returnDate < f.pickupDate) {
      return "Return Date cannot be earlier than Pickup Date.";
    }
    return null;
  }

  function renderCarTable() {
    if (!cbBody) return;
    cbBody.textContent = "";
    var rows = carFilter !== null ? carFilter : carBookings;
    if (rows.length === 0) {
      var trEmpty = document.createElement("tr");
      var tdEmpty = document.createElement("td");
      tdEmpty.colSpan = 7;
      tdEmpty.className = "empty";
      tdEmpty.textContent =
        carBookings.length === 0
          ? "No bookings added yet. Fill the form above and click Add Booking."
          : "No matching bookings found.";
      trEmpty.appendChild(tdEmpty);
      cbBody.appendChild(trEmpty);
      return;
    }

    rows.forEach(function (b) {
      var tr = document.createElement("tr");
      tr.className = "clickable-row";
      tr.title = "Click row to load into form";
      tr.addEventListener("click", function () {
        setCarForm(b);
      });
      [
        b.bookingId,
        b.customerName,
        b.contactNumber,
        b.carModel,
        b.bookingDate,
        b.pickupDate,
        b.returnDate
      ].forEach(function (val, i) {
        var td = document.createElement("td");
        if (i === 0) td.style.fontWeight = "600";
        td.textContent = val;
        tr.appendChild(td);
      });
      cbBody.appendChild(tr);
    });
  }

  var btnAdd = document.getElementById("cb-add");
  var btnLoad = document.getElementById("cb-load");
  var btnUpdate = document.getElementById("cb-update");
  var btnClear = document.getElementById("cb-clear");
  var btnSearch = document.getElementById("cb-search-btn");
  var btnAll = document.getElementById("cb-all-btn");

  if (btnAdd) {
    btnAdd.addEventListener("click", function () {
      var f = getCarForm();
      var err = validateCarForm(f);
      if (err) {
        showMsg(cbMsg, "error", err);
        return;
      }
      var exists = carBookings.some(function (b) {
        return b.bookingId.toLowerCase() === f.bookingId.toLowerCase();
      });
      if (exists) {
        showMsg(cbMsg, "error", 'Booking ID "' + f.bookingId + '" already exists. Use Load Booking or Update Booking.');
        return;
      }
      carBookings.unshift(f);
      writeStore(CAR_KEY, carBookings);
      carFilter = null;
      renderCarTable();
      showMsg(cbMsg, "success", 'Booking "' + f.bookingId + '" added successfully!');
    });
  }

  if (btnLoad) {
    btnLoad.addEventListener("click", function () {
      var id = cbId.value.trim();
      if (!id) {
        showMsg(cbMsg, "error", "Enter a Booking ID to load.");
        return;
      }
      var found = carBookings.find(function (b) {
        return b.bookingId.toLowerCase() === id.toLowerCase();
      });
      if (!found) {
        showMsg(cbMsg, "error", 'No booking found with ID "' + id + '".');
        return;
      }
      setCarForm(found);
      showMsg(cbMsg, "success", 'Loaded booking "' + found.bookingId + '" into the form.');
    });
  }

  if (btnUpdate) {
    btnUpdate.addEventListener("click", function () {
      var f = getCarForm();
      var err = validateCarForm(f);
      if (err) {
        showMsg(cbMsg, "error", err);
        return;
      }
      var idx = carBookings.findIndex(function (b) {
        return b.bookingId.toLowerCase() === f.bookingId.toLowerCase();
      });
      if (idx === -1) {
        showMsg(cbMsg, "error", 'Booking ID "' + f.bookingId + '" was not found. Add it first before updating.');
        return;
      }
      f.bookingId = carBookings[idx].bookingId;
      carBookings[idx] = f;
      writeStore(CAR_KEY, carBookings);
      carFilter = null;
      renderCarTable();
      showMsg(cbMsg, "success", 'Booking "' + f.bookingId + '" updated successfully!');
    });
  }

  if (btnClear) {
    btnClear.addEventListener("click", function () {
      setCarForm({});
      hideMsg(cbMsg);
    });
  }

  if (btnSearch) {
    btnSearch.addEventListener("click", function () {
      var q = cbSearch.value.trim().toLowerCase();
      if (!q) {
        carFilter = null;
        renderCarTable();
        showMsg(cbMsg, "error", "Enter a Booking ID, Customer Name, or Car Model to search.");
        return;
      }
      carFilter = carBookings.filter(function (b) {
        return (
          b.bookingId.toLowerCase().indexOf(q) >= 0 ||
          b.customerName.toLowerCase().indexOf(q) >= 0 ||
          b.carModel.toLowerCase().indexOf(q) >= 0
        );
      });
      renderCarTable();
      showMsg(
        cbMsg,
        carFilter.length ? "success" : "error",
        carFilter.length
          ? "Found " + carFilter.length + " matching booking(s)."
          : 'No bookings matched "' + cbSearch.value.trim() + '".'
      );
    });
  }

  if (btnAll) {
    btnAll.addEventListener("click", function () {
      cbSearch.value = "";
      carFilter = null;
      renderCarTable();
      showMsg(cbMsg, "success", "Displaying all " + carBookings.length + " booking record(s).");
    });
  }

  renderCarTable();

  /* ---------- Evaluation 3: Food Ordering Application ---------- */
  var FOOD_PRICES = {
    Pizza: 200,
    Burger: 100,
    Biryani: 150,
    Sandwich: 80
  };
  var foodOrders = [];
  var foTabs = document.querySelectorAll(".fo-tab");
  var foHome = document.getElementById("fo-view-home");
  var foOrder = document.getElementById("fo-view-order");
  var foList = document.getElementById("fo-view-list");
  var foListTab = document.getElementById("fo-tab-list");
  var foForm = document.getElementById("fo-form");
  var foName = document.getElementById("fo-name");
  var foFood = document.getElementById("fo-food");
  var foQty = document.getElementById("fo-qty");
  var foLoc = document.getElementById("fo-loc");
  var foCalc = document.getElementById("fo-calc");
  var foErr = document.getElementById("fo-error");
  var foAlert = document.getElementById("fo-alert");
  var foAlertText = document.getElementById("fo-alert-text");
  var foAlertDismiss = document.getElementById("fo-alert-dismiss");
  var foBody = document.getElementById("fo-table-body");
  var foTotal = document.getElementById("fo-total-bill");

  function switchFoodView(view) {
    if (foHome) foHome.classList.toggle("hidden", view !== "home");
    if (foOrder) foOrder.classList.toggle("hidden", view !== "order");
    if (foList) foList.classList.toggle("hidden", view !== "list");
    foTabs.forEach(function (tab) {
      tab.classList.toggle("active", tab.getAttribute("data-fo-view") === view);
    });
    hideMsg(foErr);
  }

  function updateFoodPreview() {
    if (!foFood || !foQty || !foCalc) return;
    var item = foFood.value;
    var price = FOOD_PRICES[item] || 0;
    var qty = Math.max(0, Number(foQty.value) || 0);
    foCalc.textContent = formatINR(price * qty) + " (" + item + " × " + qty + ")";
  }

  function renderFoodOrders() {
    if (!foBody || !foTotal) return;
    foBody.textContent = "";
    var overall = 0;

    if (foListTab) {
      foListTab.textContent = "Order List (" + foodOrders.length + ")";
    }

    if (foodOrders.length === 0) {
      var trEmpty = document.createElement("tr");
      var tdEmpty = document.createElement("td");
      tdEmpty.colSpan = 5;
      tdEmpty.className = "empty";
      tdEmpty.textContent = "No orders placed yet. Go to Order Food to submit an order.";
      trEmpty.appendChild(tdEmpty);
      foBody.appendChild(trEmpty);
      foTotal.textContent = "₹0";
      return;
    }

    foodOrders.forEach(function (order) {
      overall += order.total;
      var tr = document.createElement("tr");
      [
        { val: order.name, cls: "" },
        { val: order.food, cls: "" },
        { val: String(order.quantity), cls: "num" },
        { val: order.location, cls: "" },
        { val: formatINR(order.total), cls: "num" }
      ].forEach(function (c, i) {
        var td = document.createElement("td");
        if (c.cls) td.className = c.cls;
        if (i === 4) td.style.fontWeight = "600";
        td.textContent = c.val;
        tr.appendChild(td);
      });
      foBody.appendChild(tr);
    });

    foTotal.textContent = formatINR(overall);
  }

  foTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      switchFoodView(tab.getAttribute("data-fo-view"));
    });
  });

  document.querySelectorAll("[data-fo-goto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchFoodView(btn.getAttribute("data-fo-goto"));
    });
  });

  if (foFood) foFood.addEventListener("change", updateFoodPreview);
  if (foQty) foQty.addEventListener("input", updateFoodPreview);

  if (foAlertDismiss) {
    foAlertDismiss.addEventListener("click", function () {
      if (foAlert) foAlert.classList.add("hidden");
    });
  }

  if (foForm) {
    foForm.addEventListener("submit", function (e) {
      e.preventDefault();
      hideMsg(foErr);

      var name = foName.value.trim();
      var food = foFood.value;
      var qty = Number(foQty.value);
      var loc = foLoc.value.trim();

      if (!name) {
        showMsg(foErr, "error", "Please enter the customer name.");
        return;
      }
      if (!isFinite(qty) || qty < 1 || !Number.isInteger(qty)) {
        showMsg(foErr, "error", "Quantity must be a whole number of at least 1.");
        return;
      }
      if (!loc) {
        showMsg(foErr, "error", "Please enter the delivery location.");
        return;
      }

      var total = (FOOD_PRICES[food] || 0) * qty;
      foodOrders.push({
        name: name,
        food: food,
        quantity: qty,
        location: loc,
        total: total
      });

      renderFoodOrders();
      if (foAlert && foAlertText) {
        foAlertText.textContent =
          "Order placed successfully for " + name + "! " + qty + " × " + food + " = " + formatINR(total) + ".";
        foAlert.classList.remove("hidden");
      }

      foForm.reset();
      foFood.value = "Pizza";
      foQty.value = "1";
      updateFoodPreview();
      switchFoodView("list");
    });
  }

  updateFoodPreview();
  renderFoodOrders();

  /* ---------- Projects: MedSwap Screenshot Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbTitle = document.getElementById("lightbox-title");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-caption");
  var lbClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  document.querySelectorAll(".gallery-thumb").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      var fig = btn.closest("figure");
      var titleEl = fig ? fig.querySelector(".shot-title") : null;
      var capEl = fig ? fig.querySelector(".gallery-cap p") : null;
      if (!lightbox || !img) return;
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.getAttribute("alt") || "";
      lbTitle.textContent = titleEl ? titleEl.textContent : "";
      lbCap.textContent = capEl ? capEl.textContent : "";
      lightbox.hidden = false;
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });
})();
