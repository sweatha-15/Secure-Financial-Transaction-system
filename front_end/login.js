document.addEventListener("DOMContentLoaded", () => {
    console.log("LOGIN.JS LOADED");

    const form = document.getElementById("loginForm");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email")?.value?.trim();
        const password = document.getElementById("password")?.value?.trim();

        if (!email || !password) {
            alert("Both email and password are required.");
            return;
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // IMPORTANT: send email AS username
                body: JSON.stringify({ username: email, password })
            });

            const data = await response.json();
            console.log("Login Response:", data);

            if (!response.ok || !data.success) {
                alert(data.message || "Invalid login.");
                return;
            }

            // Save token + user to browser
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            // Redirect
            window.location.href = "dashboard.html";

        } catch (error) {
            console.error("Login error:", error);
            alert("Login error: " + error.message);
        }
    });
});
