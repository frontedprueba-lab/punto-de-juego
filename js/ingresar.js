let ingresoHabilitado = false;

function mostrarBienvenida() {
    const resultado = document.getElementById("resultado-ingreso");
    resultado.innerHTML = "";
    resultado.appendChild(crearTexto("p", "Bienvenido/a, " + usuarioActual.nombreCompleto + ".", "mensaje-exito"));
    let texto = "Ir a Administración";
    let destino = "administracion.html";
    if (usuarioActual.rol === "cliente") {
        texto = "Ir a Mis reservas";
        destino = "mis-reservas.html";
    }
    const enlace = crearTexto("a", texto, "btn btn-primary");
    enlace.href = destino;
    resultado.appendChild(enlace);
    document.getElementById("formulario-ingreso").hidden = true;
}

function procesarIngreso(evento) {
    evento.preventDefault();
    const nombre = limpiarTexto(document.getElementById("usuario").value);
    const contrasena = document.getElementById("contrasena").value;
    const errores = {};
    const resultado = document.getElementById("resultado-ingreso");
    resultado.textContent = "";
    if (nombre === "") {
        errores.usuario = "Escribí tu usuario.";
    }
    if (contrasena === "") {
        errores.contrasena = "Escribí tu contraseña.";
    }
    mostrarErrores(errores, ["usuario", "contrasena"]);
    if (hayErrores(errores, ["usuario", "contrasena"])) {
        return;
    }
    if (!ingresoHabilitado) {
        resultado.textContent = "Cargando usuarios. Esperá un momento antes de ingresar.";
        return;
    }
    const encontrado = buscarUsuario(usuarios, nombre);
    if (encontrado === null || encontrado.contrasena !== contrasena) {
        resultado.className = "mensaje-error mt-3";
        resultado.textContent = "Usuario o contraseña incorrectos.";
        return;
    }
    try {
        guardarDatos(clavesDatos.sesion, { usuario: encontrado.usuario });
        usuarioActual = encontrado;
        document.getElementById("contrasena").value = "";
        mostrarMenu();
        mostrarBienvenida();
    } catch (error) {
        resultado.textContent = "No se pudo guardar la sesión. Habilitá el almacenamiento del navegador.";
    }
}

async function iniciarIngreso() {
    const listo = await inicioSitio;
    if (!listo) {
        document.getElementById("resultado-ingreso").textContent = "No se pudieron cargar los usuarios. Recargá la página para volver a intentar.";
        return;
    }
    ingresoHabilitado = true;
    document.getElementById("boton-ingreso").disabled = false;
    document.getElementById("resultado-ingreso").textContent = "";
    if (usuarioActual !== null) {
        mostrarBienvenida();
    }
}
document.getElementById("formulario-ingreso").addEventListener("submit", procesarIngreso);
iniciarIngreso();
