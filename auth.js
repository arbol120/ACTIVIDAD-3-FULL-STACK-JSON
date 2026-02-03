const API = "http://localhost:3000";

document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const errorMsg = document.getElementById("errorMsg");

    try {
        const res = await fetch(API + "/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            errorMsg.textContent = data.error || "Error al iniciar sesión";
            errorMsg.style.display = "block";
            return;
        }

      
        localStorage.setItem("token", data.token);

        
        window.location.href = "index.html";

    } catch (err) {
        errorMsg.textContent = "No se pudo conectar con el servidor";
        errorMsg.style.display = "block";
    }
});
