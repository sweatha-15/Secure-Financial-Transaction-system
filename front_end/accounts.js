document.addEventListener("DOMContentLoaded", () => {

    console.log("ACCOUNTS.JS LOADED");

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

    // TEMP: since backend is not using auth, allow loading without token
    if (!user) {
        alert("No user session found. Please login.");
        window.location.href = "login.html";
        return;
    }

    loadAccounts(token, user);

    // Admin check
    if (user.role === "Admin") {
        document.getElementById("createAccountSection").style.display = "block";
        document.getElementById("createBtn").addEventListener("click", () => createAccount(token, user));
    }
});

//LOAD ACCOUNTS FROM MYSQL BACKEND
async function loadAccounts(token, user) {

    try {
        const res = await fetch("/api/accounts", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                // Authorization ignored for now
                ...(token ? { "Authorization": "Bearer " + token } : {})
            }
        });

        const data = await res.json();
        console.log("Accounts API Response:", data);

        if (!data.success) {
            document.getElementById("accountDetails").innerHTML = 
                "<p>Unable to load accounts.</p>";
            return;
        }

        const accounts = data.data;
        console.log("All Accounts:", accounts);

        if (!accounts || accounts.length === 0) {
            document.getElementById("accountDetails").innerHTML = "<p>No accounts found.</p>";
            return;
        }

        // If accounts belong to multiple users, only show user's accounts
        const userAccounts = accounts.filter(acc => acc.User_ID === user.User_ID);

        console.log("Filtered User Accounts:", userAccounts);

        if (userAccounts.length === 0) {
            document.getElementById("accountDetails").innerHTML = 
                "<p>You have no accounts.</p>";
            return;
        }

        displayAccount(userAccounts, userAccounts[0].Account_ID);

    } catch (err) {
        console.error("Account Load Error:", err);
    }
}

//DISPLAY ACCOUNT DETAILS
function displayAccount(accounts, accountId) {

    const account = accounts.find(acc => acc.Account_ID === accountId);
    const div = document.getElementById("accountDetails");

    if (!account) {
        div.innerHTML = "<p>Account not found.</p>";
        return;
    }

    div.innerHTML = `
        <h3>Account Details</h3>

        <table class="account-table">
            <tr><th>Account ID</th><td>${account.Account_ID}</td></tr>
            <tr><th>Account Type</th><td>${account.Account_Type}</td></tr>
            <tr><th>Balance</th><td>$${account.Balance}</td></tr>
            <tr><th>Status</th><td>${account.Account_Status}</td></tr>
            <tr><th>Opening Date</th><td>${account.Opening_Date}</td></tr>
            <tr><th>Owner (User ID)</th><td>${account.User_ID}</td></tr>
        </table>
    `;
}

//CREATE ACCOUNT (Admin Only)
async function createAccount(token, user) {
    const type = document.getElementById("newAccountType").value;
    const balance = Number(document.getElementById("newOpeningBalance").value);

    const body = {
        Account_Type: type,
        Balance: balance
    };

    try {
        const res = await fetch("/api/accounts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { "Authorization": "Bearer " + token } : {})
            },
            body: JSON.stringify(body)
        });

        const data = await res.json();
        console.log("Create Account Response:", data);

        if (!data.success) {
            alert(data.message || "Account creation failed");
            return;
        }

        alert("Account created successfully!");
        window.location.reload();

    } catch (err) {
        console.error("Create Account Error:", err);
        alert("Error creating account");
    }
}
