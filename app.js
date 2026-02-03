const API = "http://localhost:3000";
let token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

//  OBTENER TAREAS
async function obtenerTareas() {
    const res = await fetch(API + "/tareas", {
        headers: { "Authorization": "Bearer " + token }
    });

    if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        return;
    }

    const tareas = await res.json();
    console.log("TAREAS DEL BACKEND:", tareas); 
    render(tareas);
}

// CREAR TAREA
async function crearTarea(nombre) {
    const res = await fetch(API + "/tareas", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ titulo: nombre })
    });

    if (res.ok) obtenerTareas();
}

//  ELIMINAR 
async function eliminarTarea(id) {
    const res = await fetch(API + "/tareas/" + id, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }
    });

    if (res.ok) obtenerTareas();
}

// EDITAR / COMPLETAR 
async function editarTarea(id, nuevoTitulo, completada) {
    const res = await fetch(API + "/tareas/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ titulo: nuevoTitulo, completada })
    });

    if (res.ok) obtenerTareas();
}

// RENDER
function render(tareas) {
    const lista = document.getElementById("lista-tareas");
    lista.innerHTML = "";

    tareas.forEach(tarea => {
        const li = document.createElement("li");
        li.textContent = tarea.titulo;

        if (tarea.completada) {
            li.style.textDecoration = "line-through";
            li.style.opacity = "0.6";
        }

        // COMPLETAR / DESHACER
        const btnCompletar = document.createElement("button");
        btnCompletar.textContent = tarea.completada ? "↩️" : "✅";
        btnCompletar.title = tarea.completada ? "Marcar como pendiente" : "Completar tarea";
        btnCompletar.onclick = () => {
            editarTarea(tarea.id, tarea.titulo, !tarea.completada);
        };

        //  EDITAR
        const btnEditar = document.createElement("button");
        btnEditar.textContent = "✏️";
        btnEditar.title = "Cambiar nombre";
        btnEditar.onclick = () => {
            const nuevo = prompt("Nuevo nombre de la tarea:", tarea.titulo);
            if (nuevo) editarTarea(tarea.id, nuevo, tarea.completada);
        };

        // ELIMINAR
        const btnEliminar = document.createElement("button");
        btnEliminar.textContent = "🗑️";
        btnEliminar.title = "Eliminar tarea";
        btnEliminar.onclick = () => eliminarTarea(tarea.id);

        li.appendChild(btnCompletar);
        li.appendChild(btnEditar);
        li.appendChild(btnEliminar);
        lista.appendChild(li);
    });
}

// BOTÓN AGREGAR 
document.getElementById("agregar-tarea").addEventListener("click", async () => {
    const input = document.getElementById("nueva-tarea");
    const texto = input.value.trim();

    if (!texto) return alert("Escribe una tarea");

    await crearTarea(texto);
    input.value = "";
});

//  LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});

//  INICIAR
obtenerTareas();
