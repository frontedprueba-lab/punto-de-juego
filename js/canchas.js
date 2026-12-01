let canchasCatalogo = [];

function mostrarCanchas() {
    const filtro = document.getElementById("filtro-deporte").value;
    const lista = document.getElementById("lista-canchas");
    lista.innerHTML = "";
    const visibles = canchasCatalogo.filter(function (cancha) {
        return cancha.activa && (filtro === "" || cancha.deporte === filtro);
    });
    for (const cancha of visibles) {
        lista.appendChild(crearTarjetaCancha(cancha));
    }
    document.getElementById("cantidad-canchas").textContent = "Se muestran " + visibles.length + " canchas.";
    document.getElementById("estado-canchas").textContent = visibles.length === 0 ? "No hay canchas activas para ese deporte." : "";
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
