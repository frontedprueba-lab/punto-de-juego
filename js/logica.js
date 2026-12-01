// Funciones puras: reciben datos y devuelven resultados. No usan el DOM ni localStorage.
function calcularPrecio(precioBase, turno, socio) {
    let recargo = 0;
    if (turno >= 19) {
        recargo = precioBase * 0.20;
    }
    let descuento = 0;
    if (socio) {
        descuento = (precioBase + recargo) * 0.10;
    }
    return { base: precioBase, recargo: recargo, descuento: descuento,
        total: Math.round((precioBase + recargo - descuento) * 100) / 100 };
}

function validarReserva(solicitud, canchas, reservas, usuario, semanaEsperada) {
    const errores = {};
    const cancha = canchas.find(function (item) { return item.id === solicitud.canchaId; });
    if (!cancha || !cancha.activa) {
        errores.cancha = "Elegí una cancha activa. Esta cancha no está disponible.";
    }
    if (!Number.isInteger(solicitud.dia) || solicitud.dia < 1 || solicitud.dia > 7) {
        errores.dia = "Elegí un día de lunes a domingo.";
    }
    if (solicitud.semana !== semanaEsperada) {
        errores.dia = "Solo se puede reservar para la próxima semana. Recargá la página.";
    }
    if (!Number.isInteger(solicitud.turno) || solicitud.turno < 9 || solicitud.turno > 22) {
        errores.turno = "Elegí un turno entre las 09:00 y las 22:00.";
    }
    if (!usuario || usuario.rol !== "cliente") {
        errores.cancha = "Necesitás iniciar sesión como cliente para reservar.";
        return errores;
    }
    let cantidadDelDia = 0;
    for (const reserva of reservas) {
        if (reserva.estado === "activa" && reserva.semana === solicitud.semana && reserva.dia === solicitud.dia) {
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
    if (nombre.trim() === "") {
        errores.nombre = "Escribí el nombre de la cancha.";
    } else if (canchas.some(function (cancha) {
        return cancha.nombre.trim().toLowerCase() === nombre.trim().toLowerCase();
    })) {
        errores.nombre = "Ya existe una cancha con ese nombre, incluso si está desactivada.";
    }
    if (!["futbol", "padel", "basquetbol"].includes(deporte)) {
        errores.deporte = "Elegí uno de los tres deportes.";
    }
    if (!Number.isInteger(precio) || precio <= 0 || precio % 100 !== 0) {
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
