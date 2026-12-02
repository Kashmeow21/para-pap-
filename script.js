document.addEventListener("DOMContentLoaded", () => {
  // 1. Escenario animado: estrellas, luciérnagas doradas y ondas suaves
  const canvas = document.getElementById("escenarioFondo");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let ancho = (canvas.width = window.innerWidth);
    let alto = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      ancho = canvas.width = window.innerWidth;
      alto = canvas.height = window.innerHeight;
    });

    const estrellas = Array.from({ length: 55 }, () => ({
      x: Math.random() * ancho,
      y: Math.random() * alto,
      r: Math.random() * 1.4 + 0.4,
      fase: Math.random() * Math.PI * 2,
      velParpadeo: Math.random() * 0.025 + 0.01
    }));

    const luciernagas = Array.from({ length: 24 }, () => ({
      x: Math.random() * ancho,
      y: Math.random() * alto,
      r: Math.random() * 2.6 + 1.1,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(Math.random() * 0.25 + 0.08),
      fase: Math.random() * Math.PI * 2,
      celeste: Math.random() > 0.72
    }));

    function dibujarEscenario() {
      ctx.clearRect(0, 0, ancho, alto);

      // Estrellas suaves
      estrellas.forEach((s) => {
        s.fase += s.velParpadeo;
        const alpha = 0.25 + (Math.sin(s.fase) + 1) * 0.3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 235, ${alpha.toFixed(2)})`;
        ctx.fill();
      });

      // Luciérnagas cálidas flotantes
      luciernagas.forEach((l) => {
        l.x += l.vx;
        l.y += l.vy;
        l.fase += 0.03;

        if (l.y < -20) {
          l.y = alto + 20;
          l.x = Math.random() * ancho;
        }
        if (l.x < -20) l.x = ancho + 20;
        if (l.x > ancho + 20) l.x = -20;

        const brillo = 0.35 + (Math.sin(l.fase) + 1) * 0.32;
        const grad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 5);

        if (l.celeste) {
          grad.addColorStop(0, `rgba(125, 211, 252, ${brillo.toFixed(2)})`);
          grad.addColorStop(1, "rgba(125, 211, 252, 0)");
        } else {
          grad.addColorStop(0, `rgba(253, 230, 138, ${(brillo * 1.1).toFixed(2)})`);
          grad.addColorStop(1, "rgba(245, 158, 11, 0)");
        }

        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });

      requestAnimationFrame(dibujarEscenario);
    }

    dibujarEscenario();
  }

  // 2. Clave inicial (0212)
  const CLAVE_CORRECTA = "0212";
  const pantallaClave = document.getElementById("pantallaClave");
  const cajaClave = document.getElementById("cajaClave");
  const inputClave = document.getElementById("inputClave");
  const btnEntrar = document.getElementById("btnEntrar");
  const errorClave = document.getElementById("errorClave");
  const contenidoApp = document.getElementById("contenidoApp");

  function validarClave() {
    const valor = inputClave.value.trim();
    if (valor === CLAVE_CORRECTA) {
      errorClave.textContent = "";
      contenidoApp.classList.remove("app-oculta");
      pantallaClave.classList.add("salir");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      errorClave.textContent = "Clave incorrecta. Pista: dia y mes de tu cumple (4 digitos).";
      cajaClave.classList.remove("vibrar");
      void cajaClave.offsetWidth;
      cajaClave.classList.add("vibrar");
      inputClave.value = "";
      inputClave.focus();
    }
  }

  btnEntrar.addEventListener("click", validarClave);
  inputClave.addEventListener("keydown", (e) => {
    if (e.key === "Enter") validarClave();
  });

  // 3. Revelar cada foto al hacer clic y actualizar progreso + estados
  const cajasFoto = document.querySelectorAll(".foto-caja");
  const totalFotos = cajasFoto.length;
  let fotosReveladas = 0;

  const textoProgreso = document.getElementById("textoProgreso");
  const porcentajeProgreso = document.getElementById("porcentajeProgreso");
  const barraRelleno = document.getElementById("barraRelleno");
  const btnCarta = document.getElementById("btnCarta");
  const textoBtnCarta = document.getElementById("textoBtnCarta");
  const mensajeFinal = document.getElementById("mensajeFinal");

  cajasFoto.forEach((caja) => {
    caja.addEventListener("click", () => {
      if (caja.dataset.revelada === "true") return;

      caja.dataset.revelada = "true";
      caja.classList.remove("foto-bloqueada");

      const tarjetaArticle = caja.closest(".tarjeta");
      const cardContenido = caja.closest(".card-contenido");
      const badgeEstado = cardContenido ? cardContenido.querySelector(".estado-recuerdo") : null;

      if (tarjetaArticle) tarjetaArticle.classList.add("activa");
      if (cardContenido) cardContenido.classList.add("revelada");
      if (badgeEstado) badgeEstado.textContent = "REVELADO";

      fotosReveladas++;
      const porcentaje = Math.round((fotosReveladas / totalFotos) * 100);
      textoProgreso.textContent = `${fotosReveladas} de ${totalFotos} recuerdos revelados`;
      porcentajeProgreso.textContent = `${porcentaje}%`;
      barraRelleno.style.width = `${porcentaje}%`;

      if (fotosReveladas === totalFotos) {
        btnCarta.disabled = false;
        btnCarta.classList.remove("btn-desactivado");
        textoBtnCarta.textContent = "✦ Abrir mensaje final desbloqueado";
      } else {
        const faltan = totalFotos - fotosReveladas;
        textoBtnCarta.textContent = `🔒 Te falta revelar ${faltan} ${faltan === 1 ? "foto" : "fotos"}`;
      }
    });
  });

  // 4. Mostrar carta final tras revelar las 6 fotos
  btnCarta.addEventListener("click", () => {
    if (fotosReveladas < totalFotos) return;
    mensajeFinal.classList.remove("oculto");
    btnCarta.style.display = "none";
    mensajeFinal.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});