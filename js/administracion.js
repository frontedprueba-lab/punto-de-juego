let canchasAdmin = [];
let reservasAdmin = [];

function mostrarTablaCanchas() {
    const tabla = document.getElementById("tabla-canchas");
    tabla.innerHTML = "";
    for (const cancha of canchasAdmin) {
        const fila = document.createElement("tr");
        let techo = "No";
        if (cancha.techada) { techo = "Sí"; }
        let estado = "Desactivada";
        if (cancha.activa) { estado = "Activa"; }
        const datos = [cancha.id, cancha.nombre, nombresDeportes[cancha.deporte], formatearPrecio(cancha.precio), techo, estado];
        for (const dato of datos) { fila.appendChild(crearTexto("td", dato)); }
        const celda = document.createElement("td");
        let accion = "Activar";
        if (cancha.activa) { accion = "Desactivar"; }
        const boton = crearTexto("button", accion, "btn btn-outline-primary");
        boton.type = "button";
        boton.setAttribute("aria-label", accion + " " + cancha.nombre);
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
    const visibles = [];
    for (const reserva of reservasAdmin) {
        if ((dia === "" || reserva.dia === Number(dia)) && (canchaId === "" || reserva.canchaId === Number(canchaId))) {
            visibles.push(reserva);
        }
    }
    const resumen = calcularResumen(visibles);
    document.getElementById("resumen-admin").textContent = "Se muestran " + visibles.length + " reservas · Suma de las activas: " + formatearPrecio(resumen.total);
    const lista = document.getElementById("reservas-admin");
    lista.innerHTML = "";
    if (visibles.length === 0) { lista.appendChild(crearTexto("p", "No hay reservas para los filtros elegidos.")); }
    for (const reserva of visibles) {
        const cancha = buscarCancha(canchasAdmin, reserva.canchaId);
        const cliente = buscarUsuario(usuarios, reserva.usuario);
        let nombre = reserva.usuario;
        if (cliente !== null) { nombre = cliente.nombreCompleto; }
        lista.appendChild(crearElementoReserva(reserva, cancha, nombre, procesarCancelacionAdmin, "h3"));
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
        const cancha = buscarCancha(canchas, id);
        cancha.activa = !cancha.activa;
        guardarDatos(clavesDatos.canchas, canchas);
        await actualizarAdministracion();
        let mensaje = " desactivada. Sus reservas existentes se mantienen.";
        if (cancha.activa) { mensaje = " activada."; }
        document.getElementById("resultado-cancha").textContent = cancha.nombre + mensaje;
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
        const nombre = limpiarTexto(document.getElementById("nombre").value);
        const deporte = document.getElementById("deporte").value;
        const precio = Number(document.getElementById("precio").value);
        const errores = validarCancha(nombre, deporte, precio, canchas);
        mostrarErrores(errores, ["nombre", "deporte", "precio"]);
        if (hayErrores(errores, ["nombre", "deporte", "precio"])) { return; }
        let id = 1;
        for (const cancha of canchas) {
            if (cancha.id >= id) { id = cancha.id + 1; }
        }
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
        document.getElementById("boton-agregar-cancha").disabled = true;
    }
}
iniciarAdministracion();
