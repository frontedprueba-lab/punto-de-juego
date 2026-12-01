// Los componentes arman y devuelven elementos. La página decide dónde agregarlos.
function crearTexto(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    if (clase) {
        elemento.className = clase;
    }
    return elemento;
}

function crearTarjetaCancha(cancha) {
    const columna = document.createElement("div");
    columna.className = "col-md-6 col-lg-4";
    const tarjeta = document.createElement("article");
    tarjeta.className = "panel tarjeta-cancha";
    const banda = document.createElement("div");
    banda.className = "banda-deporte banda-" + cancha.deporte;
    banda.setAttribute("aria-hidden", "true");
    tarjeta.appendChild(banda);
    tarjeta.appendChild(crearTexto("p", nombresDeportes[cancha.deporte], "etiqueta"));
    tarjeta.appendChild(crearTexto("h2", cancha.nombre, "h4"));
    tarjeta.appendChild(crearTexto("p", cancha.techada ? "Cancha techada" : "Cancha al aire libre", "texto-secundario"));
    tarjeta.appendChild(crearTexto("p", formatearPrecio(cancha.precio), "precio-grande mb-0"));
    tarjeta.appendChild(crearTexto("p", "por hora · tarifa base", "texto-secundario"));
    const enlace = crearTexto("a", "Reservar " + cancha.nombre, "btn btn-outline-primary");
    if (usuarioActual && usuarioActual.rol === "cliente") {
        enlace.href = "reservar.html?cancha=" + cancha.id;
    } else {
        enlace.href = "ingresar.html";
    }
    tarjeta.appendChild(enlace);
    columna.appendChild(tarjeta);
    return columna;
}

function crearElementoReserva(reserva, cancha, nombreCliente, alCancelar, nivelTitulo) {
    const columna = document.createElement("div");
    columna.className = "col-md-6 col-xl-4";
    const tarjeta = document.createElement("article");
    tarjeta.className = "panel tarjeta-reserva";
    tarjeta.appendChild(crearTexto(nivelTitulo, cancha ? cancha.nombre : "Cancha no disponible", "h4"));
    if (nombreCliente) {
        tarjeta.appendChild(crearTexto("p", "Cliente: " + nombreCliente));
    }
    tarjeta.appendChild(crearTexto("p", obtenerFechaReserva(reserva.semana, reserva.dia), "mb-1"));
    tarjeta.appendChild(crearTexto("p", formatearTurno(reserva.turno)));
    tarjeta.appendChild(crearTexto("p", formatearPrecio(reserva.precio), "h4"));
    const estado = crearTexto("span", reserva.estado === "activa" ? "Activa" : "Cancelada", "estado");
    if (reserva.estado === "cancelada") {
        estado.classList.add("estado-cancelada");
    }
    const parrafo = document.createElement("p");
    parrafo.appendChild(estado);
    tarjeta.appendChild(parrafo);
    if (reserva.estado === "activa") {
        const boton = crearTexto("button", "Cancelar reserva", "btn btn-outline-danger mt-auto");
        boton.type = "button";
        boton.setAttribute("aria-label", "Cancelar reserva de " + (cancha ? cancha.nombre : "cancha") + " del " + obtenerFechaReserva(reserva.semana, reserva.dia) + " a las " + reserva.turno + ":00");
        boton.addEventListener("click", function () { alCancelar(reserva.id); });
        tarjeta.appendChild(boton);
    }
    columna.appendChild(tarjeta);
    return columna;
}
