// Estas funciones trabajan con datos. No leen ni modifican la página.
function buscarCancha(canchas, id) {
    for (const cancha of canchas) {
        if (cancha.id === id) {
            return cancha;
        }
    }
    return null;
}

function buscarUsuario(usuarios, nombre) {
    for (const usuario of usuarios) {
        if (usuario.usuario === nombre) {
            return usuario;
        }
    }
    return null;
}

function buscarReserva(reservas, id) {
    for (const reserva of reservas) {
        if (reserva.id === id) {
            return reserva;
        }
    }
    return null;
}

// Quita los espacios del principio y del final usando índices y bucles.
function limpiarTexto(texto) {
    let primero = 0;
    let ultimo = texto.length - 1;
    while (primero <= ultimo && texto[primero] === " ") {
        primero = primero + 1;
    }
    while (ultimo >= primero && texto[ultimo] === " ") {
        ultimo = ultimo - 1;
    }
    let limpio = "";
    for (let i = primero; i <= ultimo; i++) {
        limpio = limpio + texto[i];
    }
    return limpio;
}

function hayErrores(errores, campos) {
    for (const campo of campos) {
        if (errores[campo]) {
            return true;
        }
    }
    return false;
}

function calcularPrecio(precioBase, turno, socio) {
    let recargo = 0;
    if (turno >= 19) {
        recargo = precioBase * 0.20;
    }
    let descuento = 0;
    if (socio) {
        descuento = (precioBase + recargo) * 0.10;
    }
    const total = precioBase + recargo - descuento;
    return { base: precioBase, recargo: recargo, descuento: descuento, total: total };
}

function validarReserva(solicitud, canchas, reservas, usuario) {
    const errores = {};
    const cancha = buscarCancha(canchas, solicitud.canchaId);
    if (cancha === null || !cancha.activa) {
        errores.cancha = "Elegí una cancha activa. Esta cancha no está disponible.";
    }
    if (solicitud.dia < 1 || solicitud.dia > 7 || solicitud.dia % 1 !== 0) {
        errores.dia = "Elegí un día de lunes a domingo.";
    }
    if (solicitud.turno < 9 || solicitud.turno > 22 || solicitud.turno % 1 !== 0) {
        errores.turno = "Elegí un turno entre las 09:00 y las 22:00.";
    }
    if (usuario === null || usuario.rol !== "cliente") {
        errores.cancha = "Necesitás iniciar sesión como cliente para reservar.";
        return errores;
    }
    let cantidadDelDia = 0;
    for (const reserva of reservas) {
        if (reserva.estado === "activa" && reserva.dia === solicitud.dia) {
            if (reserva.canchaId === solicitud.canchaId && reserva.turno === solicitud.turno) {
                errores.turno = "La cancha ya está reservada en ese día y turno.";
            }
            if (reserva.usuario === usuario.usuario) {
                cantidadDelDia = cantidadDelDia + 1;
                if (reserva.turno === solicitud.turno) {
                    errores.turno = "Ya tenés una reserva activa en ese turno, aunque sea en otra cancha.";
                }
            }
        }
    }
    if (cantidadDelDia >= 2) {
        errores.dia = "Ya alcanzaste el máximo de dos reservas activas para ese día.";
    }
    return errores;
}

function validarCancha(nombre, deporte, precio, canchas) {
    const errores = {};
    const nombreLimpio = limpiarTexto(nombre);
    if (nombreLimpio === "") {
        errores.nombre = "Escribí el nombre de la cancha.";
    }
    for (const cancha of canchas) {
        if (limpiarTexto(cancha.nombre).toLowerCase() === nombreLimpio.toLowerCase()) {
            errores.nombre = "Ya existe una cancha con ese nombre, incluso si está desactivada.";
        }
    }
    if (deporte !== "futbol" && deporte !== "padel" && deporte !== "basquetbol") {
        errores.deporte = "Elegí uno de los tres deportes.";
    }
    if (precio <= 0 || precio % 1 !== 0 || precio % 100 !== 0) {
        errores.precio = "El precio debe ser un entero mayor que cero y múltiplo de 100.";
    }
    return errores;
}

function calcularResumen(reservas) {
    let activas = 0;
    let total = 0;
    for (const reserva of reservas) {
        if (reserva.estado === "activa") {
            activas = activas + 1;
            total = total + reserva.precio;
        }
    }
    return { activas: activas, total: total };
}
