let canchasAdmin = [];
let reservasAdmin = [];

function mostrarTablaCanchas() {
    const tabla = document.getElementById("tabla-canchas");
    tabla.innerHTML = "";
    for (const cancha of canchasAdmin) {
        const fila = document.createElement("tr");
        const datos = [cancha.id, cancha.nombre, nombresDeportes[cancha.deporte], formatearPrecio(cancha.precio), cancha.techada ? "Sí" : "No", cancha.activa ? "Activa" : "Desactivada"];
        for (const dato of datos) { fila.appendChild(crearTexto("td", dato)); }
        const celda = document.createElement("td");
        const boton = crearTexto("button", cancha.activa ? "Desactivar" : "Activar", "btn btn-outline-primary");
        boton.type = "button";
        boton.setAttribute("aria-label", (cancha.activa ? "Desactivar " : "Activar ") + cancha.nombre);
        boton.addEventListener("click", function () { cambiarEstadoCancha(cancha.id); });
        celda.appendChild(boton);
        fila.appendChild(celda);
        tabla.appendChild(fila);
    }
}

function completarFiltroCanchas() {
    const select = document.getElementById("filtro-cancha");
    const anterior = select.value;
    select.innerHTML = "";
    agregarOpcion(select, "", "Todas las canchas");
    for (const cancha of canchasAdmin) { agregarOpcion(select, cancha.id, cancha.nombre); }
    select.value = anterior;
}

function mostrarReservasAdmin() {
    const dia = document.getElementById("filtro-dia").value;
    const canchaId = document.getElementById("filtro-cancha").value;
    const visibles = reservasAdmin.filter(function (reserva) {
        return (dia === "" || reserva.dia === Number(dia)) && (canchaId === "" || reserva.canchaId === Number(canchaId));
    });
    const resumen = calcularResumen(visibles);
    document.getElementById("resumen-admin").textContent = "Se muestran " + visibles.length + " reservas · Suma de las activas: " + formatearPrecio(resumen.total);
    const lista = document.getElementById("reservas-admin");
    lista.innerHTML = "";
    if (visibles.length === 0) { lista.appendChild(crearTexto("p", "No hay reservas para los filtros elegidos.")); }
    for (const reserva of visibles) {
        const cancha = canchasAdmin.find(function (item) { return item.id === reserva.canchaId; });
        const cliente = usuarios.find(function (item) { return item.usuario === reserva.usuario; });
        lista.appendChild(crearElementoReserva(reserva, cancha, cliente ? cliente.nombreCompleto : reserva.usuario, procesarCancelacionAdmin, "h3"));
    }
}

async function actualizarAdministracion() {
    canchasAdmin = await cargarColeccion("canchas");
    reservasAdmin = await cargarColeccion("reservas");
    mostrarTablaCanchas();
    completarFiltroCanchas();
    mostrarReservasAdmin();
}

async function cambiarEstadoCancha(id) {
    try {
        const canchas = await cargarColeccion("canchas");
        exigirSesionVigente("administrador");
        const cancha = canchas.find(function (item) { return item.id === id; });
        cancha.activa = !cancha.activa;
        guardarDatos(clavesDatos.canchas, canchas);
        await actualizarAdministracion();
        document.getElementById("resultado-cancha").textContent = cancha.nombre + (cancha.activa ? " activada." : " desactivada. Sus reservas existentes se mantienen.");
    } catch (error) {
        document.getElementById("resultado-cancha").textContent = "No se pudo cambiar la cancha. " + error.message;
    }
}

async function procesarAltaCancha(evento) {
    evento.preventDefault();
    const resultado = document.getElementById("resultado-cancha");
    resultado.textContent = "";
    try {
        const canchas = await cargarColeccion("canchas");
        exigirSesionVigente("administrador");
        const nombre = document.getElementById("nombre").value.trim();
        const deporte = document.getElementById("deporte").value;
        const precio = Number(document.getElementById("precio").value);
        const errores = validarCancha(nombre, deporte, precio, canchas);
        mostrarErrores(errores, ["nombre", "deporte", "precio"]);
        if (Object.keys(errores).length > 0) { return; }
        let id = 1;
        for (const cancha of canchas) { id = Math.max(id, cancha.id + 1); }
        canchas.push({ id: id, nombre: nombre, deporte: deporte, precio: precio,
            techada: document.getElementById("techada").checked, activa: true });
        guardarDatos(clavesDatos.canchas, canchas);
        document.getElementById("formulario-cancha").reset();
        await actualizarAdministracion();
        resultado.textContent = "Cancha agregada: " + nombre + ".";
    } catch (error) {
        resultado.textContent = "No se pudo agregar la cancha. " + error.message;
    }
}

async function procesarCancelacionAdmin(id) {
    try {
        await cancelarReserva(id);
        await actualizarAdministracion();
        document.getElementById("resultado-admin").textContent = "Reserva cancelada. El turno quedó libre.";
    } catch (error) {
        document.getElementById("resultado-admin").textContent = "No se pudo cancelar. " + error.message;
    }
}

async function iniciarAdministracion() {
    await inicioSitio;
    if (!comprobarAcceso("administrador")) { return; }
    for (let dia = 1; dia <= 7; dia++) { agregarOpcion(document.getElementById("filtro-dia"), dia, diasSemana[dia - 1]); }
    document.getElementById("filtro-dia").addEventListener("change", mostrarReservasAdmin);
    document.getElementById("filtro-cancha").addEventListener("change", mostrarReservasAdmin);
    document.getElementById("formulario-cancha").addEventListener("submit", procesarAltaCancha);
    try {
        await actualizarAdministracion();
    } catch (error) {
        document.getElementById("resultado-admin").textContent = "No se pudieron cargar los datos. " + error.message;
        document.querySelector("#formulario-cancha button").disabled = true;
    }
}
iniciarAdministracion();
