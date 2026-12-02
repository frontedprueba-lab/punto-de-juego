// Casos independientes. Se ejecutan en todas las páginas y no guardan datos.
function ejecutarPruebas() {
    const usuario = { usuario: "prueba", nombreCompleto: "Cliente de prueba" };
    const canchas = [{ id: 1 }, { id: 2 }];
    const solicitud = { canchaId: 1, dia: 1, turno: 10 };
    const otraCancha = { canchaId: 2, dia: 1, turno: 10 };
    const base = { id: 1, canchaId: 1, dia: 1, turno: 10, usuario: "prueba", estado: "activa", precio: 1200 };
    const otraHora = { id: 2, canchaId: 2, dia: 1, turno: 11, usuario: "prueba", estado: "activa", precio: 500 };
    const cancelada = { canchaId: 1, dia: 1, turno: 10, usuario: "prueba", estado: "cancelada", precio: 500 };
    const otroCliente = { usuario: "otro" };
    console.assert(calcularPrecio(1000, 10).total === 1000, "01 Diurno: 1000");
    console.assert(calcularPrecio(1000, 20).total === 1200, "02 Nocturno: 1200");
    console.assert(calcularPrecio(1500, 19).total === 1800, "03 Ejemplo de la letra: 1800");
    console.assert(calcularPrecio(1000, 18).recargo === 0, "04 A las 18 no hay recargo");
    console.assert(calcularPrecio(1000, 19).recargo === 200, "05 A las 19 empieza el recargo");
    console.assert(calcularPrecio(1000, 22).total === 1200, "06 Último turno con recargo");
    console.assert(!hayErrores(validarReserva(solicitud, canchas, [], usuario), ["cancha", "dia", "turno"]), "07 Reserva válida");
    console.assert(validarReserva(solicitud, canchas, [base], usuario).turno !== undefined, "08 Cancha ocupada");
    console.assert(validarReserva(otraCancha, canchas, [base], usuario).turno !== undefined, "09 Cliente en dos canchas a la vez");
    console.assert(!hayErrores(validarReserva({ canchaId: 1, dia: 1, turno: 12 }, canchas, [base, otraHora], usuario), ["cancha", "dia", "turno"]), "10 Tercera reserva en otro turno permitida");
    console.assert(!hayErrores(validarReserva(solicitud, canchas, [cancelada], usuario), ["cancha", "dia", "turno"]), "11 Cancelada libera turno");
    console.assert(validarReserva({ canchaId: 99, dia: 1, turno: 10 }, canchas, [], usuario).cancha !== undefined, "12 Cancha inexistente");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 23 }, canchas, [], usuario).turno !== undefined, "13 No empieza a las 23");
    console.assert(validarReserva({ canchaId: 1, dia: 0, turno: 10 }, canchas, [], usuario).dia !== undefined, "14 Día obligatorio");
    console.assert(!hayErrores(validarReserva({ canchaId: 1, dia: 7, turno: 22 }, canchas, [], usuario), ["cancha", "dia", "turno"]), "15 Domingo a las 22 válido");
    console.assert(validarReserva(solicitud, canchas, [], null).cancha !== undefined, "16 Visitante no reserva");
    console.assert(!hayErrores(validarReserva({ canchaId: 2, dia: 1, turno: 10 }, canchas, [base], otroCliente), ["cancha", "dia", "turno"]), "17 Otro cliente en otra cancha permitido");
    console.assert(validarReserva({ canchaId: 1, dia: 8, turno: 10 }, canchas, [], usuario).dia !== undefined, "18 No existe día 8");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 9.5 }, canchas, [], usuario).turno !== undefined, "19 Hora entera");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 8 }, canchas, [], usuario).turno !== undefined, "20 No empieza a las 8");
    console.assert(validarReserva({ canchaId: 0, dia: 1, turno: 10 }, canchas, [], usuario).cancha !== undefined, "21 Cancha obligatoria");
    console.assert(validarReserva({ canchaId: 1, dia: 1, turno: 0 }, canchas, [], usuario).turno !== undefined, "22 Turno obligatorio");
    console.assert(validarReserva({ canchaId: 1, dia: 1.5, turno: 10 }, canchas, [], usuario).dia !== undefined, "23 Día entero");
    console.assert(!hayErrores(validarReserva({ canchaId: 1, dia: 2, turno: 10 }, canchas, [base], usuario), ["cancha", "dia", "turno"]), "24 Otro día permitido");
    console.assert(!hayErrores(validarReserva({ canchaId: 1, dia: 1, turno: 11 }, canchas, [base], usuario), ["cancha", "dia", "turno"]), "25 Turno consecutivo permitido");
    console.assert(validarReserva(solicitud, canchas, [base], otroCliente).turno !== undefined, "26 Cancha ocupada por otro cliente");
    console.assert(calcularResumen([base, otraHora, cancelada]).total === 1700, "27 Total solo de activas");
    console.assert(calcularResumen([base, otraHora, cancelada]).activas === 2, "28 Contar solo activas");
    console.assert(calcularResumen([]).total === 0, "29 Lista vacía");
    console.assert(calcularResumen([cancelada]).activas === 0, "30 Canceladas no cuentan como activas");
    console.log("30 pruebas ejecutadas. Si no hay Assertion failed, todas pasaron.");
}

ejecutarPruebas();
