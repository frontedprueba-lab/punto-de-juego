// Cada componente recibe datos y devuelve el elemento armado.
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
    tarjeta.appendChild(crearTexto("h2", cancha.nombre, "h4"));
    tarjeta.appendChild(crearTexto("p", nombresDeportes[cancha.deporte]));
    let techo = "Cancha al aire libre";
    if (cancha.techada) {
        techo = "Cancha techada";
    }
    tarjeta.appendChild(crearTexto("p", techo));
    tarjeta.appendChild(crearTexto("p", "Precio por hora: " + formatearPrecio(cancha.precio)));
    const enlace = crearTexto("a", "Reservar " + cancha.nombre, "btn btn-primary");
    enlace.href = "ingresar.html";
    if (usuarioActual !== null && usuarioActual.rol === "cliente") {
        enlace.href = "reservar.html";
        enlace.addEventListener("click", function (evento) {
            try {
                // La siguiente página lee esta selección y luego la borra.
                guardarDatos("pdj_cancha_elegida", cancha.id);
            } catch (error) {
                evento.preventDefault();
                mostrarAvisoGlobal("No se pudo guardar la cancha elegida. Habilitá el almacenamiento del navegador.");
            }
        });
    }
    tarjeta.appendChild(enlace);
    columna.appendChild(tarjeta);
    return columna;
}

function crearElementoReserva(reserva, cancha, nombreCliente, alCancelar, nivelTitulo) {
    const columna = document.createElement("div");
    columna.className = "col-md-6 col-lg-4";
    const tarjeta = document.createElement("article");
    tarjeta.className = "panel tarjeta-reserva";
    let nombreCancha = "Cancha no disponible";
    if (cancha !== null) {
        nombreCancha = cancha.nombre;
    }
    tarjeta.appendChild(crearTexto(nivelTitulo, nombreCancha, "h4"));
    if (nombreCliente !== "") {
        tarjeta.appendChild(crearTexto("p", "Cliente: " + nombreCliente));
    }
    const dia = diasSemana[reserva.dia - 1];
    tarjeta.appendChild(crearTexto("p", dia + " · " + formatearTurno(reserva.turno)));
    tarjeta.appendChild(crearTexto("p", "Precio: " + formatearPrecio(reserva.precio)));
    let estado = "Activa";
    if (reserva.estado === "cancelada") {
        estado = "Cancelada";
    }
    tarjeta.appendChild(crearTexto("p", "Estado: " + estado));
    if (reserva.estado === "activa") {
        const boton = crearTexto("button", "Cancelar reserva", "btn btn-outline-danger");
        boton.type = "button";
        boton.setAttribute("aria-label", "Cancelar reserva de " + nombreCancha + " del " + dia + " a las " + reserva.turno + ":00");
        boton.addEventListener("click", function () {
            alCancelar(reserva.id);
        });
        tarjeta.appendChild(boton);
    }
    columna.appendChild(tarjeta);
    return columna;
}
