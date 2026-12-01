let canchasCatalogo = [];

function mostrarCanchas() {
    const filtro = document.getElementById("filtro-deporte").value;
    const lista = document.getElementById("lista-canchas");
    lista.innerHTML = "";
    let cantidad = 0;
    for (const cancha of canchasCatalogo) {
        if (cancha.activa && (filtro === "" || cancha.deporte === filtro)) {
            lista.appendChild(crearTarjetaCancha(cancha));
            cantidad = cantidad + 1;
        }
    }
    document.getElementById("cantidad-canchas").textContent = "Se muestran " + cantidad + " canchas.";
    document.getElementById("estado-canchas").textContent = "";
    if (cantidad === 0) {
        document.getElementById("estado-canchas").textContent = "No hay canchas activas para ese deporte.";
    }
}

async function iniciarCanchas() {
    await inicioSitio;
    try {
        canchasCatalogo = await cargarColeccion("canchas");
        mostrarCanchas();
        document.getElementById("filtro-deporte").addEventListener("change", mostrarCanchas);
    } catch (error) {
        const mensaje = document.getElementById("estado-canchas");
        mensaje.className = "mensaje-error";
        mensaje.textContent = "No se pudieron cargar las canchas. Revisá tu conexión y volvé a intentar. Si estás trabajando en tu computadora, usá Live Server.";
    }
}
iniciarCanchas();
