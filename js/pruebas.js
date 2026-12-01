// Casos independientes, como en la demostración de componentes y pruebas del curso.
// Se ejecutan en todas las páginas. No modifican los datos del sitio.
function ejecutarPruebas() {
    const usuario = { usuario: "prueba", rol: "cliente", socio: true };
    const canchas = [{ id: 1, activa: true }, { id: 2, activa: true }, { id: 3, activa: false }];
    const semana = "2026-12-07";
    const solicitud = { canchaId: 1, dia: 1, turno: 10, semana: semana };
    const otraCancha = { canchaId: 2, dia: 1, turno: 10, semana: semana };
    const base = { id: 1, canchaId: 1, dia: 1, turno: 10, semana: semana, usuario: "prueba", estado: "activa", precio: 1080 };
    const otraHora = { id: 2, canchaId: 2, dia: 1, turno: 11, semana: semana, usuario: "prueba", estado: "activa", precio: 500 };
    const cancelada = { canchaId: 1, dia: 1, turno: 10, semana: semana, usuario: "prueba", estado: "cancelada", precio: 500 };
    const semanaAnterior = { canchaId: 1, dia: 1, turno: 10, semana: "2026-11-30", usuario: "prueba", estado: "activa" };
    console.assert(calcularPrecio(1000, 10, false).total === 1000, "01 Diurno no socio: 1000");
    console.assert(calcularPrecio(1000, 20, false).total === 1200, "02 Nocturno no socio: 1200");
    console.assert(calcularPrecio(1000, 20, true).total === 1080, "03 Nocturno socio: 1080");
    console.assert(calcularPrecio(1000, 10, true).total === 900, "04 Diurno socio: 900");
    console.assert(calcularPrecio(1000, 18, false).recargo === 0, "05 A las 18 no hay recargo");
    console.assert(calcularPrecio(1000, 19, false).total === 1200, "06 A las 19 empieza el recargo");
    console.assert(Object.keys(validarReserva(solicitud, canchas, [], usuario, semana)).length === 0, "07 Reserva válida");
    console.assert(Boolean(validarReserva(solicitud, canchas, [base], usuario, semana).turno), "08 Cancha y turno ocupados");
    console.assert(Boolean(validarReserva(otraCancha, canchas, [base], usuario, semana).turno), "09 Cliente no puede estar en dos canchas a la vez");
    console.assert(Boolean(validarReserva(solicitud, canchas, [base, otraHora], usuario, semana).dia), "10 Máximo dos activas por día");
    console.assert(Object.keys(validarReserva(solicitud, canchas, [cancelada], usuario, semana)).length === 0, "11 Cancelada libera turno y cupo");
    console.assert(Boolean(validarReserva({ canchaId: 3, dia: 1, turno: 10, semana: semana }, canchas, [], usuario, semana).cancha), "12 Cancha desactivada");
    console.assert(Boolean(validarReserva({ canchaId: 1, dia: 1, turno: 23, semana: semana }, canchas, [], usuario, semana).turno), "13 No se puede empezar a las 23");
    console.assert(Boolean(validarReserva({ canchaId: 1, dia: 0, turno: 10, semana: semana }, canchas, [], usuario, semana).dia), "14 Día obligatorio");
    console.assert(Object.keys(validarReserva({ canchaId: 1, dia: 7, turno: 22, semana: semana }, canchas, [], usuario, semana)).length === 0, "15 Domingo a las 22 es válido");
    console.assert(Boolean(validarReserva(solicitud, canchas, [], null, semana).cancha), "16 Visitante no puede reservar");
    console.assert(Boolean(validarReserva(solicitud, canchas, [], { rol: "administrador" }, semana).cancha), "17 Administrador no reserva como cliente");
    console.assert(Object.keys(validarReserva(solicitud, canchas, [semanaAnterior], usuario, semana)).length === 0, "18 Otra semana no bloquea");
    console.assert(Boolean(validarReserva(solicitud, canchas, [], usuario, "2026-12-14").dia), "19 Solo próxima semana");
    console.assert(Boolean(validarReserva({ canchaId: 1, dia: 1, turno: 8, semana: semana }, canchas, [], usuario, semana).turno), "20 No se puede empezar a las 8");
    console.assert(Boolean(validarCancha("   ", "padel", 100, []).nombre), "21 Nombre obligatorio");
    console.assert(Boolean(validarCancha(" norte ", "futbol", 1000, [{ nombre: "Norte" }]).nombre), "22 Nombre duplicado sin distinguir mayúsculas");
    console.assert(Boolean(validarCancha("Nueva", "padel", 150, []).precio), "23 Precio debe ser múltiplo de 100");
    console.assert(Boolean(validarCancha("Nueva", "padel", 0, []).precio), "24 Precio debe ser positivo");
    console.assert(Boolean(validarCancha("Nueva", "", 100, []).deporte), "25 Deporte obligatorio");
    console.assert(Object.keys(validarCancha("Nueva", "padel", 100, [])).length === 0, "26 Alta válida");
    console.assert(calcularResumen([base, otraHora, cancelada]).total === 1580, "27 Total solo de activas");
    console.assert(calcularResumen([base, otraHora, cancelada]).activas === 2, "28 Contar solo activas");
    console.assert(calcularResumen([]).total === 0, "29 Lista vacía");
    console.assert(Boolean(validarReserva({ canchaId: 99, dia: 1, turno: 10, semana: semana }, canchas, [], usuario, semana).cancha), "30 Cancha inexistente");
    console.log("30 pruebas ejecutadas. Si no hay Assertion failed, todas pasaron.");
}
ejecutarPruebas();
