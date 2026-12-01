// Código que usan todas las páginas.
let prefijoRuta = "../";
if (document.getElementById("inicio") !== null) {
    prefijoRuta = "";
}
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
    localStorage.setItem(clave, JSON.stringify(datos));
}

async function leerArchivo(nombre) {
    const respuesta = await fetch(prefijoRuta + "datos/" + nombre + ".json");
    if (!respuesta.ok) {
        throw new Error("No se pudo leer " + nombre + ".json.");
    }
    const datos = await respuesta.json();
    return datos;
}

async function cargarColeccion(nombre) {
    const guardados = leerGuardado(clavesDatos[nombre]);
    if (guardados !== null) {
        return guardados;
    }
    const iniciales = await leerArchivo(nombre);
    return iniciales;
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
    if (document.getElementById(pagina) !== null) {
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
    if (usuarioActual === null) {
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
    salir.className = "btn btn-outline-light";
    salir.textContent = "Salir";
    salir.addEventListener("click", cerrarSesion);
    itemSalir.appendChild(salir);
    menu.appendChild(itemSalir);
}

function cerrarSesion() {
    try {
        localStorage.removeItem(clavesDatos.sesion);
        usuarioActual = null;
        mostrarMenu();
        // El enlace Inicio siempre está presente en el menú.
        document.getElementById("aviso-global").innerHTML = "";
        mostrarAvisoGlobal("Sesión cerrada. Podés volver a Inicio o ingresar con otra cuenta.");
        const contenido = document.getElementById("contenido-protegido");
        if (contenido !== null) {
            contenido.hidden = true;
            comprobarAcceso("");
        }
        const formulario = document.getElementById("formulario-ingreso");
        if (formulario !== null) {
            formulario.hidden = false;
            formulario.reset();
            document.getElementById("resultado-ingreso").innerHTML = "";
        }
    } catch (error) {
        mostrarAvisoGlobal("No se pudo cerrar la sesión. Habilitá el almacenamiento del navegador.");
    }
}

function comprobarAcceso(rol) {
    let permitido = false;
    if (usuarioActual !== null && usuarioActual.rol === rol) {
        permitido = true;
    }
    const contenido = document.getElementById("contenido-protegido");
    const aviso = document.getElementById("acceso");
    contenido.hidden = !permitido;
    aviso.innerHTML = "";
    if (!permitido) {
        const mensaje = document.createElement("p");
        mensaje.textContent = "Necesitás ingresar con una cuenta habilitada para usar esta página.";
        const enlace = document.createElement("a");
        enlace.href = "ingresar.html";
        enlace.textContent = "Ingresar con una cuenta habilitada";
        aviso.appendChild(mensaje);
        aviso.appendChild(enlace);
    }
    return permitido;
}

function exigirSesionVigente(rol) {
    const sesion = leerGuardado(clavesDatos.sesion);
    if (usuarioActual === null || sesion === null || sesion.usuario !== usuarioActual.usuario) {
        throw new Error("La sesión cambió. Volvé a ingresar con una cuenta habilitada.");
    }
    if (rol !== "" && usuarioActual.rol !== rol) {
        throw new Error("Esta cuenta no tiene permiso para realizar el cambio.");
    }
}

async function iniciarSitio() {
    try {
        usuarios = await leerArchivo("usuarios");
        const sesion = leerGuardado(clavesDatos.sesion);
        if (sesion !== null) {
            usuarioActual = buscarUsuario(usuarios, sesion.usuario);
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

function mostrarErrores(errores, campos) {
    for (const id of campos) {
        const campo = document.getElementById(id);
        const mensaje = document.getElementById("error-" + id);
        mensaje.textContent = "";
        campo.classList.remove("campo-invalido");
        if (errores[id]) {
            mensaje.textContent = errores[id];
            campo.classList.add("campo-invalido");
        }
    }
}

function formatearPrecio(precio) {
    return "$ " + precio + " UYU";
}

function formatearHora(hora) {
    if (hora < 10) {
        return "0" + hora + ":00";
    }
    return hora + ":00";
}

function formatearTurno(turno) {
    return formatearHora(turno) + " a " + formatearHora(turno + 1);
}

function agregarOpcion(select, valor, texto) {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = texto;
    select.appendChild(opcion);
}

async function cancelarReserva(id) {
    const reservas = await cargarColeccion("reservas");
    exigirSesionVigente("");
    const reserva = buscarReserva(reservas, id);
    if (reserva === null || reserva.estado !== "activa") {
        throw new Error("La reserva ya no está activa. Recargá la página.");
    }
    if (usuarioActual.rol !== "administrador" && reserva.usuario !== usuarioActual.usuario) {
        throw new Error("No tenés permiso para cancelar esta reserva.");
    }
    reserva.estado = "cancelada";
    guardarDatos(clavesDatos.reservas, reservas);
}

// iniciarSitio devuelve una promesa. Cada página espera su resultado con await.
const inicioSitio = iniciarSitio();
