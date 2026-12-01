
const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");
const expenseCount = document.getElementById("expenseCount");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formHeading = document.getElementById("formHeading");

let expenses = [];
let editingExpenseId = null;

const   categoryIcons = {
  Food: "bi-cup-hot",
  Travel: "bi-car-front",
  Shopping: "bi-bag",
  Bills: "bi-receipt",
  Entertainment: "bi-controller",
  Health: "bi-heart-pulse",
  Other: "bi-three-dots"
};

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2
  }).format(value);
}

function renderExpenses() {
  const total = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  totalAmount.textContent = formatCurrency(total);

  expenseCount.textContent = `${expenses.length} ${
    expenses.length === 1 ? "expense" : "expenses"
  } added`;

  if (expenses.length === 0) {
    expenseList.innerHTML = `
      <div class="empty-state text-center py-5">
        <div class="empty-icon mb-3">
          <i class="bi bi-receipt"></i>
        </div>
        <h3 class="h6 fw-semibold">No expenses yet</h3>
        <p class="text-secondary small mb-0">
          Your added expenses will appear here.
        </p>
      </div>
    `;
    return;
  }

  expenseList.innerHTML = expenses.map((expense) => `
    <div class="expense-item">
      <div class="category-icon">
        <i class="bi ${
          categoryIcons[expense.category] || categoryIcons.Other
        }"></i>
      </div>

      <div class="expense-details flex-grow-1">
        <div class="expense-description">
          ${escapeHTML(expense.description)}
        </div>
        <div class="expense-meta">
          ${escapeHTML(expense.category)}
        </div>
      </div>

      <div class="expense-right">
        <div class="expense-amount">
          ${formatCurrency(expense.amount)}
        </div>

        <div class="expense-actions">
          <button
            class="action-btn edit"
            type="button"
            aria-label="Edit expense"
            data-action="edit"
            data-id="${expense.id}"
          >
            <i class="bi bi-pencil"></i>
          </button>

          <button
            class="action-btn delete"
            type="button"
            aria-label="Delete expense"
            data-action="delete"
            data-id="${expense.id}"
          >
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function resetForm() {
  expenseForm.reset();

  editingExpenseId = null;

  formHeading.textContent = "Add an expense";

  submitButton.innerHTML =
    '<i class="bi bi-plus-circle me-2"></i>Add Expense';

  cancelEditButton.classList.add("d-none");
}

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(amountInput.value);
  const description = descriptionInput.value.trim();
  const category = categoryInput.value;

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !description ||
    !category
  ) {
    return;
  }

  if (editingExpenseId !== null) {
    expenses = expenses.map((expense) =>
      expense.id === editingExpenseId
        ? {
            ...expense,
            amount,
            description,
            category
          }
        : expense
    );
  } else {
    expenses.unshift({
      id: Date.now().toString(),
      amount,
      description,
      category
    });
  }

  saveExpenses();
  renderExpenses();
  resetForm();
});

expenseList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const expenseId = button.dataset.id;
  const action = button.dataset.action;

  const selectedExpense = expenses.find(
    (expense) => expense.id === expenseId
  );

  if (!selectedExpense) {
    return;
  }

  if (action === "edit") {
    editingExpenseId = expenseId;

    amountInput.value = selectedExpense.amount;
    descriptionInput.value = selectedExpense.description;
    categoryInput.value = selectedExpense.category;

    formHeading.textContent = "Edit expense";

    submitButton.innerHTML =
      '<i class="bi bi-check-circle me-2"></i>Update Expense';

    cancelEditButton.classList.remove("d-none");

    amountInput.focus();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  if (action === "delete") {
    expenses = expenses.filter(
      (expense) => expense.id !== expenseId
    );

    if (editingExpenseId === expenseId) {
      resetForm();
    }

    saveExpenses();
    renderExpenses();
  }
});

cancelEditButton.addEventListener("click", resetForm);

renderExpenses();
