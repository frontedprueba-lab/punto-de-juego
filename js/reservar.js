let canchasReserva = [];

function obtenerSolicitud() {
    return {
        canchaId: Number(document.getElementById("cancha").value),
        dia: Number(document.getElementById("dia").value),
        turno: Number(document.getElementById("turno").value)
    };
}

function mostrarPrecio() {
    const solicitud = obtenerSolicitud();
    const cancha = buscarCancha(canchasReserva, solicitud.canchaId);
    const detalle = document.getElementById("detalle-precio");
    detalle.innerHTML = "";
    if (cancha === null || solicitud.turno === 0) {
        detalle.appendChild(crearTexto("p", "Elegí una cancha y un turno para conocer el precio final."));
        return;
    }
    const precio = calcularPrecio(cancha.precio, solicitud.turno, usuarioActual.socio);
    detalle.appendChild(crearTexto("p", "Tarifa base: " + formatearPrecio(precio.base)));
    detalle.appendChild(crearTexto("p", "Recargo nocturno (20 %): " + formatearPrecio(precio.recargo)));
    detalle.appendChild(crearTexto("p", "Descuento de socio (10 %): " + formatearPrecio(precio.descuento)));
    detalle.appendChild(crearTexto("p", "Precio final: " + formatearPrecio(precio.total), "fw-bold"));
}

function mostrarConfirmacion(reserva, cancha) {
    const resultado = document.getElementById("resultado-reserva");
    resultado.innerHTML = "";
    resultado.appendChild(crearTexto("h2", "¡Reserva confirmada!", "h4 mensaje-exito"));
    resultado.appendChild(crearTexto("p", cancha.nombre + " · " + diasSemana[reserva.dia - 1] + " · " + formatearTurno(reserva.turno)));
    resultado.appendChild(crearTexto("p", "Precio final: " + formatearPrecio(reserva.precio)));
    const enlace = crearTexto("a", "Ver mis reservas", "btn btn-primary");
    enlace.href = "mis-reservas.html";
    resultado.appendChild(enlace);
}

function esperar(milisegundos) {
    return new Promise(function (resolver) {
        setTimeout(resolver, milisegundos);
    });
}

async function guardarReserva(solicitud) {
    // Se vuelve a leer para comprobar la disponibilidad después de la espera.
    canchasReserva = await cargarColeccion("canchas");
    const reservas = await cargarColeccion("reservas");
    exigirSesionVigente("cliente");
    const errores = validarReserva(solicitud, canchasReserva, reservas, usuarioActual);
    mostrarErrores(errores, ["cancha", "dia", "turno"]);
    if (hayErrores(errores, ["cancha", "dia", "turno"])) {
        document.getElementById("resultado-reserva").textContent = "La disponibilidad cambió. Revisá los campos indicados.";
        return;
    }
    const cancha = buscarCancha(canchasReserva, solicitud.canchaId);
    let id = 1;
    for (const reserva of reservas) {
        if (reserva.id >= id) {
            id = reserva.id + 1;
        }
    }
    const precio = calcularPrecio(cancha.precio, solicitud.turno, usuarioActual.socio);
    const nueva = { id: id, usuario: usuarioActual.usuario, canchaId: cancha.id,
        dia: solicitud.dia, turno: solicitud.turno, precio: precio.total, estado: "activa" };
    reservas.push(nueva);
    guardarDatos(clavesDatos.reservas, reservas);
    mostrarConfirmacion(nueva, cancha);
}

async function procesarReserva(evento) {
    evento.preventDefault();
    const resultado = document.getElementById("resultado-reserva");
    const campos = document.getElementById("campos-reserva");
    resultado.textContent = "";
    campos.disabled = true;
    try {
        canchasReserva = await cargarColeccion("canchas");
        const reservas = await cargarColeccion("reservas");
        exigirSesionVigente("cliente");
        const solicitud = obtenerSolicitud();
        const errores = validarReserva(solicitud, canchasReserva, reservas, usuarioActual);
        mostrarErrores(errores, ["cancha", "dia", "turno"]);
        if (!hayErrores(errores, ["cancha", "dia", "turno"])) {
            resultado.textContent = "Procesando reserva...";
            await esperar(1500);
            await guardarReserva(solicitud);
        }
    } catch (error) {
        resultado.textContent = "No se pudo guardar la reserva. " + error.message;
    }
    campos.disabled = false;
}

function completarOpcionesReserva() {
    const selectCancha = document.getElementById("cancha");
    for (const cancha of canchasReserva) {
        if (cancha.activa) {
            agregarOpcion(selectCancha, cancha.id, cancha.nombre + " · " + nombresDeportes[cancha.deporte]);
        }
    }
    for (let dia = 1; dia <= 7; dia++) {
        agregarOpcion(document.getElementById("dia"), dia, diasSemana[dia - 1]);
    }
    for (let turno = 9; turno <= 22; turno++) {
        agregarOpcion(document.getElementById("turno"), turno, formatearTurno(turno));
    }
    const elegida = leerGuardado("pdj_cancha_elegida");
    const cancha = buscarCancha(canchasReserva, elegida);
    if (cancha !== null && cancha.activa) {
        selectCancha.value = cancha.id;
    }
    localStorage.removeItem("pdj_cancha_elegida");
}

async function iniciarReservar() {
    await inicioSitio;
    if (!comprobarAcceso("cliente")) {
        return;
    }
    try {
        canchasReserva = await cargarColeccion("canchas");
        document.getElementById("semana-reserva").textContent = "Reservas para la próxima semana, de lunes a domingo.";
        completarOpcionesReserva();
        document.getElementById("cancha").addEventListener("change", mostrarPrecio);
        document.getElementById("turno").addEventListener("change", mostrarPrecio);
        document.getElementById("formulario-reserva").addEventListener("submit", procesarReserva);
    } catch (error) {
        document.getElementById("campos-reserva").disabled = true;
        document.getElementById("resultado-reserva").textContent = "No se pudieron cargar las canchas. " + error.message;
    }
}
iniciarReservar();
