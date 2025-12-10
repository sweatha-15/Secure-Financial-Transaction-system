document.addEventListener("DOMContentLoaded", async () => {
    console.log("Dashboard Loaded");

    const sideMenu = document.getElementById("sideMenu");
    const menuToggle = document.getElementById("menuToggle");
    const logoutBtn = document.getElementById("logoutBtn");

    const token = localStorage.getItem("token");

    // If no token → force login
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    let user = null;

    // --- FETCH USER PROFILE FROM BACKEND ---
    try {
        const res = await fetch("/api/auth/profile", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await res.json();
        console.log("PROFILE DATA:", data);

        if (!res.ok || !data.success) {
            alert("Session expired. Please login again.");
            localStorage.clear();
            window.location.href = "login.html";
            return;
        }

        user = data.user; // { id, Username, role }
        localStorage.setItem("user", JSON.stringify(user));

    } catch (err) {
        console.error("Profile fetch error:", err);
        alert("Unable to load user profile.");
        window.location.href = "login.html";
        return;
    }

    // --- DISPLAY USER INFO ---
    document.getElementById("homeUserInfo").innerHTML = `
        <p><strong>Username:</strong> ${user.Username}</p>
        <p><strong>User ID:</strong> ${user.id}</p>
        <p><strong>Role:</strong> ${user.role}</p>
    `;

    // --- MENU TOGGLE ---
    menuToggle.addEventListener("click", () => {
        sideMenu.classList.toggle("side-menu-open");
    });

    // --- LOGOUT ---
    logoutBtn.addEventListener("click", () => {
        localStorage.clear();
        window.location.href = "login.html";
    });
});
