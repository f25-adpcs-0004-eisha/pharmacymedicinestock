$(document).ready(function () {
  const STORAGE_KEY = "pharmacyMedicines";
  const DEFAULT_MEDICINES = [
    { id: 1, name: "Panadol 500mg", category: "Tablet", price: 45.0, stock: 120 },
    { id: 2, name: "Augmentin 625mg", category: "Tablet", price: 380.0, stock: 40 },
    { id: 3, name: "Brufen Syrup", category: "Syrup", price: 165.0, stock: 35 },
    { id: 4, name: "Risek 20mg", category: "Capsule", price: 240.0, stock: 60 },
    { id: 5, name: "Ceftriaxone 1g", category: "Injection", price: 310.0, stock: 25 },
    { id: 6, name: "Tobrex Eye Drops", category: "Drops", price: 290.0, stock: 18 }
  ];

  function getMedicines() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MEDICINES));
      return [...DEFAULT_MEDICINES];
    }
    return JSON.parse(saved);
  }

  function saveMedicines(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  // Check login status
  const isLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";

  if (isLoggedIn) {
    $("#btnLoginLink").addClass("d-none");
    $("#btnLogout").removeClass("d-none");
    $("#formCard").removeClass("d-none");
    $("#modeText").text("Admin Mode (Add, Edit & Delete Enabled)");
    $("#statusBadge").text("Admin");
  }

  // Logout
  $("#btnLogout").on("click", function () {
    sessionStorage.removeItem("isLoggedIn");
    location.reload();
  });

  // Pure Bootstrap 5 badge classes
  const badgeClass = (cat) => {
    const map = {
      Tablet: "bg-primary",
      Syrup: "bg-danger",
      Capsule: "bg-success",
      Injection: "bg-warning text-dark",
      Drops: "bg-info text-dark"
    };
    return map[cat] || "bg-secondary";
  };

  function resetForm() {
    $("#medicineForm")[0].reset();
    $("#medicineId").val("");
    $("#formTitle").text("Add New Medicine");
    $("#btnSave").text("Save Medicine");
  }

  const table = $("#medicinesTable").DataTable({
    data: getMedicines(),
    language: {
      search: "",
      searchPlaceholder: "Search medicines..."
    },
    columns: [
      { data: "id" },
      { data: "name", className: "fw-semibold" },
      {
        data: "category",
        render: (cat) => `<span class="badge rounded-pill px-3 py-2 ${badgeClass(cat)}">${cat}</span>`
      },
      {
        data: "price",
        render: (p) => `Rs. ${Number(p).toFixed(2)}`
      },
      { data: "stock" },
      {
        data: null,
        orderable: false,
        visible: isLoggedIn,
        className: "text-center",
        render: (row) => `
          <button class="btn btn-sm btn-outline-primary me-1 btn-edit"
            data-id="${row.id}"
            data-name="${row.name}"
            data-category="${row.category}"
            data-price="${row.price}"
            data-stock="${row.stock}">Edit</button>
          <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${row.id}">Delete</button>
        `
      }
    ]
  });

  function refreshTable() {
    table.clear().rows.add(getMedicines()).draw(false);
  }

  // SAVE (Create & Update)
  $("#medicineForm").on("submit", function (e) {
    e.preventDefault();
    if (!isLoggedIn) return;

    const list = getMedicines();
    const idVal = $("#medicineId").val();
    const name = $("#medicineName").val().trim();
    const category = $("#medicineCategory").val();
    const price = Number($("#medicinePrice").val());
    const stock = Number($("#medicineStock").val());

    if (idVal) {
      const idx = list.findIndex((m) => m.id === Number(idVal));
      if (idx !== -1) {
        list[idx] = { id: Number(idVal), name, category, price, stock };
      }
    } else {
      const nextId = list.length ? Math.max(...list.map((m) => m.id)) + 1 : 1;
      list.push({ id: nextId, name, category, price, stock });
    }

    saveMedicines(list);
    refreshTable();
    resetForm();
  });

  // CLEAR / CANCEL
  $("#btnReset").on("click", resetForm);

  // EDIT
  $("#medicinesTable").on("click", ".btn-edit", function () {
    const btn = $(this);
    $("#medicineId").val(btn.data("id"));
    $("#medicineName").val(btn.data("name"));
    $("#medicineCategory").val(btn.data("category"));
    $("#medicinePrice").val(btn.data("price"));
    $("#medicineStock").val(btn.data("stock"));
    $("#formTitle").text("Edit Medicine (#" + btn.data("id") + ")");
    $("#btnSave").text("Update Medicine");
    document.getElementById("formCard").scrollIntoView({ behavior: "smooth" });
  });

  // DELETE
  $("#medicinesTable").on("click", ".btn-delete", function () {
    if (!isLoggedIn) return;
    const id = Number($(this).data("id"));
    if (confirm("Are you sure you want to delete this medicine?")) {
      const updated = getMedicines().filter((m) => m.id !== id);
      saveMedicines(updated);
      refreshTable();
      resetForm();
    }
  });
});