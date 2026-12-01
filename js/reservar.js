let canchasReserva = [];
let semanaReserva = "";

function obtenerSolicitud() {
    return {
        canchaId: Number(document.getElementById("cancha").value),
        dia: Number(document.getElementById("dia").value),
        turno: Number(document.getElementById("turno").value),
        semana: semanaReserva
    };
}

function mostrarPrecio() {
    const solicitud = obtenerSolicitud();
    const cancha = canchasReserva.find(function (item) { return item.id === solicitud.canchaId; });
    const detalle = document.getElementById("detalle-precio");
    detalle.innerHTML = "";
    if (!cancha || solicitud.turno === 0) {
        detalle.appendChild(crearTexto("p", "Elegí una cancha y un turno para conocer el precio final."));
        return;
    }
    const precio = calcularPrecio(cancha.precio, solicitud.turno, usuarioActual.socio);
    detalle.appendChild(crearTexto("p", "Tarifa base: " + formatearPrecio(precio.base)));
    detalle.appendChild(crearTexto("p", "Recargo nocturno (20 %): " + formatearPrecio(precio.recargo)));
    detalle.appendChild(crearTexto("p", "Descuento de socio (10 %): " + formatearPrecio(precio.descuento)));
    detalle.appendChild(crearTexto("p", "Precio final: " + formatearPrecio(precio.total), "precio-grande"));
}

function mostrarConfirmacion(reserva, cancha) {
    const resultado = document.getElementById("resultado-reserva");
    resultado.innerHTML = "";
    resultado.appendChild(crearTexto("h2", "¡Reserva confirmada!", "h4 mensaje-exito"));
    resultado.appendChild(crearTexto("p", cancha.nombre + " · " + obtenerFechaReserva(reserva.semana, reserva.dia) + " · " + formatearTurno(reserva.turno)));
    resultado.appendChild(crearTexto("p", "Precio final: " + formatearPrecio(reserva.precio)));
    const enlace = crearTexto("a", "Ver mis reservas", "btn btn-outline-primary");
    enlace.href = "mis-reservas.html";
    resultado.appendChild(enlace);
}

async function guardarReservaConfirmada(solicitud) {
    exigirSesionVigente("cliente");
    // Se releen los datos al terminar la espera, por si cambiaron en otra pestaña.
    canchasReserva = await cargarColeccion("canchas");
    const reservas = await cargarColeccion("reservas");
    exigirSesionVigente("cliente");
    const errores = validarReserva(solicitud, canchasReserva, reservas, usuarioActual, obtenerProximaSemana());
    if (Object.keys(errores).length > 0) {
        document.getElementById("campos-reserva").disabled = false;
    }
    mostrarErrores(errores, ["cancha", "dia", "turno"]);
    if (Object.keys(errores).length > 0) {
        document.getElementById("resultado-reserva").textContent = "La disponibilidad cambió. Revisá los campos indicados.";
        return;
    }
    const cancha = canchasReserva.find(function (item) { return item.id === solicitud.canchaId; });
    let id = 1;
    for (const reserva of reservas) { id = Math.max(id, reserva.id + 1); }
    const nueva = { id: id, usuario: usuarioActual.usuario, canchaId: cancha.id,
        dia: solicitud.dia, turno: solicitud.turno, semana: solicitud.semana,
        precio: calcularPrecio(cancha.precio, solicitud.turno, usuarioActual.socio).total, estado: "activa" };
    reservas.push(nueva);
    guardarDatos(clavesDatos.reservas, reservas);
    mostrarConfirmacion(nueva, cancha);
}

async function procesarReserva(evento) {
    evento.preventDefault();
    const resultado = document.getElementById("resultado-reserva");
    const campos = document.getElementById("campos-reserva");
    resultado.textContent = "";
    // Se bloquea de inmediato para impedir dos envíos mientras se leen los datos.
    campos.disabled = true;
    try {
        canchasReserva = await cargarColeccion("canchas");
        const reservas = await cargarColeccion("reservas");
        const solicitud = obtenerSolicitud();
        const errores = validarReserva(solicitud, canchasReserva, reservas, usuarioActual, obtenerProximaSemana());
        campos.disabled = false;
        mostrarErrores(errores, ["cancha", "dia", "turno"]);
        if (Object.keys(errores).length > 0) { return; }
        campos.disabled = true;
        resultado.textContent = "Procesando reserva...";
        // La espera de 1500 milisegundos simula el procesamiento solicitado.
        setTimeout(async function () {
            try {
                await guardarReservaConfirmada(solicitud);
            } catch (error) {
                resultado.textContent = "No se pudo guardar la reserva. " + error.message;
            }
            campos.disabled = false;
        }, 1500);
    } catch (error) {
        campos.disabled = false;
        resultado.textContent = "No se pudieron leer los datos. " + error.message;
    }
}

function completarOpcionesReserva() {
    const selectCancha = document.getElementById("cancha");
    for (const cancha of canchasReserva) {
        if (cancha.activa) {
            agregarOpcion(selectCancha, cancha.id, cancha.nombre + " · " + nombresDeportes[cancha.deporte]);
        }
    }
    for (let dia = 1; dia <= 7; dia++) {
        agregarOpcion(document.getElementById("dia"), dia, obtenerFechaReserva(semanaReserva, dia));
    }
    for (let turno = 9; turno <= 22; turno++) {
        agregarOpcion(document.getElementById("turno"), turno, formatearTurno(turno));
    }
    // El enlace del catálogo lleva el identificador en la dirección, por ejemplo ?cancha=3.
    const parametros = new URLSearchParams(window.location.search);
    const elegida = parametros.get("cancha");
    if (elegida && canchasReserva.some(function (cancha) { return cancha.activa && String(cancha.id) === elegida; })) {
        selectCancha.value = elegida;
    }
}

async function iniciarReservar() {
    await inicioSitio;
    if (!comprobarAcceso("cliente")) { return; }
    try {
        canchasReserva = await cargarColeccion("canchas");
        semanaReserva = obtenerProximaSemana();
        document.getElementById("semana-reserva").textContent = "Reservas del " + obtenerFechaReserva(semanaReserva, 1) + " al " + obtenerFechaReserva(semanaReserva, 7) + ".";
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
