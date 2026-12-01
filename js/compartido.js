// Código compartido: sesión, navegación, archivos JSON y almacenamiento.
const paginaActual = document.body.dataset.pagina;
const prefijoRuta = paginaActual === "inicio" ? "" : "../";
const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const nombresDeportes = { futbol: "Fútbol 5", padel: "Pádel", basquetbol: "Básquetbol" };
const clavesDatos = { canchas: "pdj_canchas", reservas: "pdj_reservas", sesion: "pdj_sesion" };
let usuarios = [];
let usuarioActual = null;

function leerGuardado(clave) {
    const texto = localStorage.getItem(clave);
    if (texto === null) {
        return null;
    }
    return JSON.parse(texto);
}

function guardarDatos(clave, datos) {
    // Si falla el guardado, la página lo informa y no anuncia un éxito falso.
    localStorage.setItem(clave, JSON.stringify(datos));
}

function exigirSesionVigente(rol) {
    const sesion = leerGuardado(clavesDatos.sesion);
    if (!usuarioActual || !sesion || sesion.usuario !== usuarioActual.usuario || (rol && usuarioActual.rol !== rol)) {
        throw new Error("La sesión cambió. Volvé a ingresar con una cuenta habilitada.");
    }
}

async function leerArchivo(nombre) {
    const respuesta = await fetch(prefijoRuta + "datos/" + nombre + ".json");
    if (!respuesta.ok) {
        throw new Error("No se pudo leer " + nombre + ".json.");
    }
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) {
        throw new Error("El archivo " + nombre + ".json debe contener una lista.");
    }
    return datos;
}

async function cargarColeccion(nombre) {
    const guardados = leerGuardado(clavesDatos[nombre]);
    if (guardados !== null) {
        if (!Array.isArray(guardados)) {
            throw new Error("Los datos guardados de " + nombre + " no son válidos.");
        }
        return guardados;
    }
    return await leerArchivo(nombre);
}

function mostrarAvisoGlobal(texto) {
    document.getElementById("aviso-global").textContent = texto;
}

function crearEnlaceMenu(texto, ruta, pagina) {
    const item = document.createElement("li");
    item.className = "nav-item";
    const enlace = document.createElement("a");
    enlace.className = "nav-link";
    enlace.textContent = texto;
    enlace.href = prefijoRuta + ruta;
    if (paginaActual === pagina) {
        enlace.classList.add("active");
        enlace.setAttribute("aria-current", "page");
    }
    item.appendChild(enlace);
    return item;
}

function mostrarMenu() {
    const menu = document.getElementById("enlaces-menu");
    menu.innerHTML = "";
    menu.appendChild(crearEnlaceMenu("Inicio", "index.html", "inicio"));
    menu.appendChild(crearEnlaceMenu("Canchas", "paginas/canchas.html", "canchas"));
    if (!usuarioActual) {
        menu.appendChild(crearEnlaceMenu("Ingresar", "paginas/ingresar.html", "ingresar"));
        return;
    }
    if (usuarioActual.rol === "cliente") {
        menu.appendChild(crearEnlaceMenu("Reservar", "paginas/reservar.html", "reservar"));
        menu.appendChild(crearEnlaceMenu("Mis reservas", "paginas/mis-reservas.html", "mis-reservas"));
    } else {
        menu.appendChild(crearEnlaceMenu("Administración", "paginas/administracion.html", "administracion"));
    }
    const itemNombre = document.createElement("li");
    const nombre = document.createElement("span");
    nombre.className = "nombre-sesion";
    nombre.textContent = usuarioActual.nombreCompleto;
    itemNombre.appendChild(nombre);
    menu.appendChild(itemNombre);
    const itemSalir = document.createElement("li");
    const salir = document.createElement("button");
    salir.type = "button";
    salir.className = "btn btn-outline-primary";
    salir.textContent = "Salir";
    salir.addEventListener("click", cerrarSesion);
    itemSalir.appendChild(salir);
    menu.appendChild(itemSalir);
}

function cerrarSesion() {
    try {
        localStorage.removeItem(clavesDatos.sesion);
        usuarioActual = null;
        window.location.href = prefijoRuta + "index.html";
    } catch (error) {
        mostrarAvisoGlobal("No se pudo cerrar la sesión. Habilitá el almacenamiento del navegador.");
    }
}

function comprobarAcceso(rol) {
    const permitido = usuarioActual !== null && usuarioActual.rol === rol;
    const contenido = document.getElementById("contenido-protegido");
    const aviso = document.getElementById("acceso");
    contenido.hidden = !permitido;
    aviso.innerHTML = "";
    if (!permitido) {
        const mensaje = document.createElement("p");
        mensaje.textContent = rol === "cliente" ? "Esta página es solo para clientes." : "Esta página es solo para administradores.";
        const enlace = document.createElement("a");
        enlace.href = "ingresar.html";
        enlace.textContent = "Ingresar con una cuenta habilitada";
        aviso.appendChild(mensaje);
        aviso.appendChild(enlace);
    }
    return permitido;
}

async function iniciarSitio() {
    try {
        usuarios = await leerArchivo("usuarios");
        const sesion = leerGuardado(clavesDatos.sesion);
        if (sesion) {
            usuarioActual = usuarios.find(function (usuario) { return usuario.usuario === sesion.usuario; }) || null;
        }
        mostrarMenu();
        return true;
    } catch (error) {
        usuarioActual = null;
        mostrarMenu();
        mostrarAvisoGlobal("No se pudieron cargar los datos de acceso. Abrí el sitio con Live Server y habilitá el almacenamiento del navegador.");
        return false;
    }
}

function mostrarErrorCampo(id, mensaje) {
    const campo = document.getElementById(id);
    document.getElementById("error-" + id).textContent = mensaje || "";
    campo.classList.toggle("campo-invalido", Boolean(mensaje));
    campo.setAttribute("aria-invalid", mensaje ? "true" : "false");
}

function mostrarErrores(errores, campos) {
    let primero = null;
    for (const id of campos) {
        mostrarErrorCampo(id, errores[id]);
        if (errores[id] && primero === null) {
            primero = document.getElementById(id);
        }
    }
    if (primero) {
        primero.focus();
    }
}

function formatearPrecio(precio) {
    return "$ " + precio.toLocaleString("es-UY", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " UYU";
}

function formatearTurno(turno) {
    return String(turno).padStart(2, "0") + ":00 a " + String(turno + 1).padStart(2, "0") + ":00";
}

function obtenerFechaLocal(fecha) {
    return fecha.getFullYear() + "-" + String(fecha.getMonth() + 1).padStart(2, "0") + "-" + String(fecha.getDate()).padStart(2, "0");
}

function obtenerProximaSemana() {
    const fecha = new Date();
    // getDay devuelve 0 el domingo y 1 el lunes. Siempre se avanza al lunes siguiente.
    const avance = fecha.getDay() === 0 ? 1 : 8 - fecha.getDay();
    fecha.setDate(fecha.getDate() + avance);
    return obtenerFechaLocal(fecha);
}

function obtenerFechaReserva(semana, dia) {
    const partes = semana.split("-");
    const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]) + dia - 1);
    return diasSemana[dia - 1] + " " + fecha.toLocaleDateString("es-UY");
}

function agregarOpcion(select, valor, texto) {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = texto;
    select.appendChild(opcion);
}

async function cancelarReserva(id) {
    const reservas = await cargarColeccion("reservas");
    exigirSesionVigente();
    const reserva = reservas.find(function (item) { return item.id === id; });
    if (!reserva || reserva.estado !== "activa") {
        throw new Error("La reserva ya no está activa. Recargá la página.");
    }
    if (!usuarioActual || (usuarioActual.rol !== "administrador" && reserva.usuario !== usuarioActual.usuario)) {
        throw new Error("No tenés permiso para cancelar esta reserva.");
    }
    reserva.estado = "cancelada";
    guardarDatos(clavesDatos.reservas, reservas);
}

// El evento storage avisa a las otras pestañas cuando cambia la sesión guardada.
window.addEventListener("storage", function (evento) {
    if (evento.key === clavesDatos.sesion || evento.key === null) {
        window.location.reload();
    }
});

// Los otros archivos esperan esta promesa para usar la sesión ya cargada.
const inicioSitio = iniciarSitio();
