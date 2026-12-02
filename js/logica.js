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

function calcularPrecio(precioBase, turno) {
    let recargo = 0;
    if (turno >= 19) {
        recargo = precioBase * 0.20;
    }
    const total = precioBase + recargo;
    return { base: precioBase, recargo: recargo, total: total };
}

function validarReserva(solicitud, canchas, reservas, usuario) {
    const errores = {};
    const cancha = buscarCancha(canchas, solicitud.canchaId);
    if (cancha === null) {
        errores.cancha = "Elegí una cancha disponible.";
    }
    if (solicitud.dia < 1 || solicitud.dia > 7 || solicitud.dia % 1 !== 0) {
        errores.dia = "Elegí un día de lunes a domingo.";
    }
    if (solicitud.turno < 9 || solicitud.turno > 22 || solicitud.turno % 1 !== 0) {
        errores.turno = "Elegí un turno entre las 09:00 y las 22:00.";
    }
    if (usuario === null) {
        errores.cancha = "Necesitás iniciar sesión como cliente para reservar.";
        return errores;
    }
    for (const reserva of reservas) {
        if (reserva.estado === "activa" && reserva.dia === solicitud.dia) {
            if (reserva.canchaId === solicitud.canchaId && reserva.turno === solicitud.turno) {
                errores.turno = "La cancha ya está reservada en ese día y turno.";
            }
            if (reserva.usuario === usuario.usuario) {
                if (reserva.turno === solicitud.turno) {
                    errores.turno = "Ya tenés una reserva activa en ese turno, aunque sea en otra cancha.";
                }
            }
        }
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
