let ingresoHabilitado = false;

function mostrarBienvenida() {
    const resultado = document.getElementById("resultado-ingreso");
    resultado.innerHTML = "";
    resultado.appendChild(crearTexto("p", "Bienvenido/a, " + usuarioActual.nombreCompleto + ".", "mensaje-exito"));
    const enlace = crearTexto("a", usuarioActual.rol === "cliente" ? "Ir a Mis reservas" : "Ir a Administración", "btn btn-outline-primary");
    enlace.href = usuarioActual.rol === "cliente" ? "mis-reservas.html" : "administracion.html";
    resultado.appendChild(enlace);
    document.getElementById("formulario-ingreso").hidden = true;
}

function procesarIngreso(evento) {
    evento.preventDefault();
    const nombre = document.getElementById("usuario").value.trim();
    const contrasena = document.getElementById("contrasena").value;
    const errores = {};
    const resultado = document.getElementById("resultado-ingreso");
    resultado.textContent = "";
    if (nombre === "") { errores.usuario = "Escribí tu usuario."; }
    if (contrasena === "") { errores.contrasena = "Escribí tu contraseña."; }
    mostrarErrores(errores, ["usuario", "contrasena"]);
    if (Object.keys(errores).length > 0) { return; }
    if (!ingresoHabilitado) {
        resultado.textContent = "Cargando usuarios. Esperá un momento antes de ingresar.";
        return;
    }
    const encontrado = usuarios.find(function (usuario) {
        return usuario.usuario === nombre && usuario.contrasena === contrasena;
    });
    if (!encontrado) {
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
    if (usuarioActual) { mostrarBienvenida(); }
}
// Se intercepta desde el comienzo, incluso si el archivo de usuarios sigue cargando.
document.getElementById("formulario-ingreso").addEventListener("submit", procesarIngreso);
iniciarIngreso();
