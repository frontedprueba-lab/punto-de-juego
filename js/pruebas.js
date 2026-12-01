// Casos independientes, como en la demostración de componentes y pruebas del curso.
// Se ejecutan en todas las páginas. No modifican los datos del sitio.
function ejecutarPruebas() {
    const usuario = { usuario: "prueba", rol: "cliente", socio: true };
    const canchas = [{ id: 1, activa: true }, { id: 2, activa: true }, { id: 3, activa: false }];
    const solicitud = { canchaId: 1, dia: 1, turno: 10 };
    const otraCancha = { canchaId: 2, dia: 1, turno: 10 };
    const base = { id: 1, canchaId: 1, dia: 1, turno: 10, usuario: "prueba", estado: "activa", precio: 1080 };
    const otraHora = { id: 2, canchaId: 2, dia: 1, turno: 11, usuario: "prueba", estado: "activa", precio: 500 };
    const cancelada = { canchaId: 1, dia: 1, turno: 10, usuario: "prueba", estado: "cancelada", precio: 500 };
    console.assert(calcularPrecio(1000, 10, false).total === 1000, "01 Diurno no socio: 1000");
    console.assert(calcularPrecio(1000, 20, false).total === 1200, "02 Nocturno no socio: 1200");
    console.assert(calcularPrecio(1000, 20, true).total === 1080, "03 Nocturno socio: 1080");
    console.assert(calcularPrecio(1000, 10, true).total === 900, "04 Diurno socio: 900");
    console.assert(calcularPrecio(1000, 18, false).recargo === 0, "05 A las 18 no hay recargo");
    console.assert(calcularPrecio(1000, 19, false).total === 1200, "06 A las 19 empieza el recargo");
    console.assert(!hayErrores(validarReserva(solicitud, canchas, [], usuario), ["cancha", "dia", "turno"]), "07 Reserva válida");
    console.assert(validarReserva(solicitud, canchas, [base], usuario).turno !== undefined, "08 Cancha y turno ocupados");
    console.assert(validarReserva(otraCancha, canchas, [base], usuario).turno !== undefined, "09 Cliente no puede estar en dos canchas a la vez");
    console.assert(validarReserva(solicitud, canchas, [base, otraHora], usuario).dia !== undefined, "10 Máximo dos activas por día");
    console.assert(!hayErrores(validarReserva(solicitud, canchas, [cancelada], usuario), ["cancha", "dia", "turno"]), "11 Cancelada libera turno y cupo");
    console.assert(validarReserva({ canchaId: 3, dia: 1, turno: 10 }, canchas, [], usuario).cancha !== undefined, "12 Cancha desactivada");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 23 }, canchas, [], usuario).turno !== undefined, "13 No se puede empezar a las 23");
    console.assert(validarReserva({ canchaId: 1, dia: 0, turno: 10 }, canchas, [], usuario).dia !== undefined, "14 Día obligatorio");
    console.assert(!hayErrores(validarReserva({ canchaId: 1, dia: 7, turno: 22 }, canchas, [], usuario), ["cancha", "dia", "turno"]), "15 Domingo a las 22 es válido");
    console.assert(validarReserva(solicitud, canchas, [], null).cancha !== undefined, "16 Visitante no puede reservar");
    console.assert(validarReserva(solicitud, canchas, [], { rol: "administrador" }).cancha !== undefined, "17 Administrador no reserva como cliente");
    console.assert(validarReserva({ canchaId: 1, dia: 8, turno: 10 }, canchas, [], usuario).dia !== undefined, "18 No existe el día 8");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 9.5 }, canchas, [], usuario).turno !== undefined, "19 El turno debe ser una hora entera");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 8 }, canchas, [], usuario).turno !== undefined, "20 No se puede empezar a las 8");
    console.assert(validarCancha("   ", "padel", 100, []).nombre !== undefined, "21 Nombre obligatorio");
    console.assert(validarCancha(" norte ", "futbol", 1000, [{ nombre: "Norte" }]).nombre !== undefined, "22 Nombre duplicado sin distinguir mayúsculas");
    console.assert(validarCancha("Nueva", "padel", 150, []).precio !== undefined, "23 Precio debe ser múltiplo de 100");
    console.assert(validarCancha("Nueva", "padel", 0, []).precio !== undefined, "24 Precio debe ser positivo");
    console.assert(validarCancha("Nueva", "", 100, []).deporte !== undefined, "25 Deporte obligatorio");
    console.assert(!hayErrores(validarCancha("Nueva", "padel", 100, []), ["nombre", "deporte", "precio"]), "26 Alta válida");
    console.assert(calcularResumen([base, otraHora, cancelada]).total === 1580, "27 Total solo de activas");
    console.assert(calcularResumen([base, otraHora, cancelada]).activas === 2, "28 Contar solo activas");
    console.assert(calcularResumen([]).total === 0, "29 Lista vacía");
    console.assert(validarReserva({ canchaId: 99, dia: 1, turno: 10 }, canchas, [], usuario).cancha !== undefined, "30 Cancha inexistente");
    console.log("30 pruebas ejecutadas. Si no hay Assertion failed, todas pasaron.");
}
ejecutarPruebas();
