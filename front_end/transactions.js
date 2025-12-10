document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("loggedUser"));

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    loadAccounts(token, user.User_ID);
    loadTransactions(token, user.User_ID);

    document.getElementById("backToDashboard").addEventListener("click", () => {
        window.location.href = "dashboard.html";
    });
});

// Load Accounts for Dropdown
async function loadAccounts(token, userId) {
    const res = await fetch("/api/accounts", {
        headers: { Authorization: "Bearer " + token }
    });

    const json = await res.json();
    const select = document.getElementById("selectAccount");
    select.innerHTML = "";

    if (json.success && json.data) {
        const myAcc = json.data.filter(a => a.User_ID === userId);

        if (myAcc.length === 0) {
            select.innerHTML = "<option>No accounts found</option>";
        } else {
            myAcc.forEach(a => {
                const opt = document.createElement("option");
                opt.value = a.Account_ID;
                opt.textContent = `${a.Account_Type} (${a.Account_ID})`;
                select.appendChild(opt);
            });

            select.addEventListener("change", renderTransactions);
        }
    } else {
        select.innerHTML = "<option>Failed to load accounts</option>";
    }
}

// Load Transactions for the Selected Account
async function loadTransactions(token, userId) {
    const res = await fetch("/api/transactions", {
        headers: { Authorization: "Bearer " + token }
    });

    const json = await res.json();

    if (json.success && json.data) {
        window.allTx = json.data.filter(t => t.User_ID === userId);
        window.txPage = 1;
        renderTransactions();
    } else {
        document.getElementById("transactionsList").innerHTML = "<p>Failed to load transactions.</p>";
    }
}

// Render Transactions for the selected account
function renderTransactions() {
    const list = document.getElementById("transactionsList");
    const select = document.getElementById("selectAccount");

    if (!window.allTx) return;

    const accountId = select.value;

    // Filter transactions for the selected account
    const filtered = window.allTx.filter(tx => tx.Account_ID === accountId);

    const start = (window.txPage - 1) * 5;
    const page = filtered.slice(start, start + 5);

    list.innerHTML = "";

    if (page.length === 0) {
        list.innerHTML = "<p>No transactions found.</p>";
        return;
    }

    page.forEach(t => {
        list.innerHTML += `
            <div class="box">
                <p><strong>${t.Transaction_Type}</strong> - ${t.Amount} ${t.Currency}</p>
                <p>${t.Transaction_Description}</p>
                <p>Date: ${t.Transaction_Date}</p>
                <p>Status: ${t.Transaction_Status}</p>
                <p>Payment Method: ${t.Payment_Method}</p>
            </div>
        `;
    });

    updateTxPagination(filtered.length);
}

// Pagination controls
function updateTxPagination(total) {
    const pag = document.getElementById("txPagination");
    const page = window.txPage;

    pag.innerHTML = `
        <button ${page === 1 ? "disabled" : ""} onclick="txPrev()">Prev</button>
        <span>Page ${page}</span>
        <button ${(page * 5) >= total ? "disabled" : ""} onclick="txNext()">Next</button>
    `;
}

function txPrev() {
    if (window.txPage > 1) {
        window.txPage--;
        renderTransactions();
    }
}

function txNext() {
    const select = document.getElementById("selectAccount");

    const total = window.allTx.filter(
        tx => tx.Account_ID === select.value
    ).length;

    if ((window.txPage * 5) < total) {
        window.txPage++;
        renderTransactions();
    }
}
