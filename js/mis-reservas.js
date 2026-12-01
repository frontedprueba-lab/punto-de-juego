async function procesarCancelacionCliente(id) {
    const resultado = document.getElementById("resultado-reservas");
    try {
        await cancelarReserva(id);
        await mostrarMisReservas();
        resultado.textContent = "Reserva cancelada. El turno quedó libre.";
    } catch (error) {
        resultado.textContent = "No se pudo cancelar. " + error.message;
    }
}

async function mostrarMisReservas() {
    const canchas = await cargarColeccion("canchas");
    const reservas = await cargarColeccion("reservas");
    const propias = reservas.filter(function (reserva) { return reserva.usuario === usuarioActual.usuario; });
    const lista = document.getElementById("lista-reservas");
    lista.innerHTML = "";
    const resumen = calcularResumen(propias);
    document.getElementById("resumen-reservas").textContent = resumen.activas + " reservas activas · Total a pagar: " + formatearPrecio(resumen.total);
    if (propias.length === 0) {
        lista.appendChild(crearTexto("p", "Todavía no tenés reservas. Elegí una cancha para tu próximo partido."));
    }
    for (const reserva of propias) {
        const cancha = canchas.find(function (item) { return item.id === reserva.canchaId; });
        lista.appendChild(crearElementoReserva(reserva, cancha, "", procesarCancelacionCliente, "h2"));
    }
}

async function iniciarMisReservas() {
    await inicioSitio;
    if (!comprobarAcceso("cliente")) { return; }
    try {
        await mostrarMisReservas();
    } catch (error) {
        document.getElementById("resultado-reservas").textContent = "No se pudieron cargar tus reservas. " + error.message;
    }
}
iniciarMisReservas();
