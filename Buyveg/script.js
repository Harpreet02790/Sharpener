
const API_URL = "https://6b24da76b0d81f3ce2a0822b.mockapi.io/vegetables";

const form = document.getElementById("vegetableForm");
const list = document.getElementById("vegetableList");
const message = document.getElementById("message");

let vegetables = [];

// Show message
function setMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
}

// API request
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    if (response.status === 204) return null;

    return response.json();
}

// Format quantity
function formatKG(value) {
    return `${Number(value || 0).toLocaleString("en-IN")} KG`;
}

// Load vegetables
async function loadVegetables() {
    list.innerHTML = '<p class="empty-state">Loading...</p>';

    try {
        vegetables = await apiRequest(API_URL);
        renderVegetables();
        setMessage("");
    } catch (error) {
        list.innerHTML = `<p class="empty-state">${escapeHTML(error.message)}</p>`;
        setMessage(error.message, true);
    }
}

// Render vegetables
function renderVegetables() {

    const remaining = vegetables.reduce(
        (sum, item) => sum + Number(item.remainingQuantity || 0), 0
    );

    const purchased = vegetables.reduce(
        (sum, item) => sum + Number(item.purchasedQuantity || 0), 0
    );

    document.getElementById("vegetableCount").textContent =
        vegetables.length;

    document.getElementById("remainingTotal").textContent =
        formatKG(remaining);

    document.getElementById("purchasedTotal").textContent =
        formatKG(purchased);

    if (vegetables.length === 0) {
        list.innerHTML = `
            <p class="empty-state">
                No vegetables added yet.
            </p>
        `;
        return;
    }

    list.innerHTML = vegetables.map(item => {

        const remainingQty = Number(item.remainingQuantity || 0);
        const purchasedQty = Number(item.purchasedQuantity || 0);

        return `
            <div class="vegetable-card">

                <div>
                    <h3 class="veg-name">
                        ${escapeHTML(item.name)}
                    </h3>

                    <div class="veg-details">

                        Initial Quantity:
                        <strong>${formatKG(item.initialQuantity)}</strong>
                        <br>

                        Remaining:
                        <strong>${formatKG(remainingQty)}</strong>
                        <br>

                        Purchased:
                        <strong>${formatKG(purchasedQty)}</strong>
                        <br>

                        Price:
                        <strong>₹${Number(item.pricePerKg).toFixed(2)} / KG</strong>

                        ${remainingQty === 0
                            ? '<br><span class="purchased-tag">Fully Purchased</span>'
                            : ''
                        }

                    </div>
                </div>

                <div class="card-actions">

                    ${remainingQty > 0
                        ? `<button class="buy-btn" data-buy="${item.id}">
                            Buy
                           </button>`
                        : ''
                    }

                    <button class="delete-btn" data-delete="${item.id}">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }).join("");
}

// Add vegetable
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const quantity = Number(document.getElementById("quantity").value);
    const price = Number(document.getElementById("price").value);

    if (!name || quantity <= 0 || price < 0) {
        setMessage("Please enter valid vegetable details.", true);
        return;
    }

    try {

        setMessage("Adding vegetable...");

        await apiRequest(API_URL, {
            method: "POST",

            body: JSON.stringify({
                name: name,
                initialQuantity: quantity,
                remainingQuantity: quantity,
                purchasedQuantity: 0,
                pricePerKg: price
            })
        });

        form.reset();

        setMessage("Vegetable added successfully!");

        await loadVegetables();

    } catch (error) {
        setMessage(error.message, true);
    }

});

// Buy and Delete
list.addEventListener("click", async function(event) {

    const buyId = event.target.dataset.buy;
    const deleteId = event.target.dataset.delete;

    // BUY VEGETABLE
    if (buyId) {

        const item = vegetables.find(
            v => String(v.id) === String(buyId)
        );

        if (!item) return;

        const remaining = Number(item.remainingQuantity);

        const input = prompt(
            `How many KG of ${item.name} did you buy?\nRemaining: ${remaining} KG`
        );

        if (input === null) return;

        const quantity = Number(input);

        if (!Number.isFinite(quantity) || quantity <= 0) {
            setMessage("Enter a valid quantity.", true);
            return;
        }

        if (quantity > remaining) {
            setMessage(`Only ${remaining} KG is available!`, true);
            return;
        }

        try {

            const updatedData = {
                ...item,
                initialQuantity: Number(item.initialQuantity),
                remainingQuantity: Number(
                    (remaining - quantity).toFixed(2)
                ),
                purchasedQuantity: Number(
                    (
                        Number(item.purchasedQuantity || 0) +
                        quantity
                    ).toFixed(2)
                )
            };

            await apiRequest(`${API_URL}/${item.id}`, {
                method: "PUT",
                body: JSON.stringify(updatedData)
            });

            setMessage(`${quantity} KG purchased successfully!`);

            await loadVegetables();

        } catch (error) {
            setMessage(error.message, true);
        }

    }

    // DELETE VEGETABLE
    if (deleteId) {

        const item = vegetables.find(
            v => String(v.id) === String(deleteId)
        );

        if (!item) return;

        const confirmDelete = confirm(
            `Are you sure you want to delete ${item.name}?`
        );

        if (!confirmDelete) return;

        try {

            await apiRequest(`${API_URL}/${item.id}`, {
                method: "DELETE"
            });

            setMessage("Vegetable deleted successfully!");

            await loadVegetables();

        } catch (error) {
            setMessage(error.message, true);
        }

    }

});

// Refresh button
document.getElementById("refreshBtn").addEventListener(
    "click",
    loadVegetables
);

// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Initial API call
loadVegetables();
