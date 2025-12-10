let logPage = 1;
const logsPerPage = 5;

document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");
    if (!token) return (window.location.href = "login.html");

    document.getElementById("logoutBtn").addEventListener("click", () => {
        localStorage.clear();
        window.location.href = "login.html";
    });

    const res = await fetch("/api/auditlogs/me", {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    window.allLogs = data.data;

    renderLogs();
});

function renderLogs() {
    const div = document.getElementById("logsList");
    const pag = document.getElementById("logsPagination");

    div.innerHTML = "";

    const start = (logPage - 1) * logsPerPage;
    const pageData = window.allLogs.slice(start, start + logsPerPage);

    pageData.forEach(l => {
        div.innerHTML += `
            <div class="box">
                <p><strong>${l.Action_Type}</strong></p>
                <p>${l.Action_Description}</p>
                <p>${l.Action_Timestamp}</p>
            </div>
        `;
    });

    pag.innerHTML = `
        <button ${logPage === 1 ? "disabled" : ""} onclick="logPrev()">Prev</button>
        <span>${logPage}</span>
        <button ${(logPage * logsPerPage) >= window.allLogs.length ? "disabled" : ""} onclick="logNext()">Next</button>
    `;
}

function logPrev() { logPage--; renderLogs(); }
function logNext() { logPage++; renderLogs(); }
