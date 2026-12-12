/* KAFFY - script.js */
/* ---------- Utilidades ---------- */

// Convierte céntimos en texto de precio: 320 -> "3,20 €"
function formatearPrecio(centimos) {
  let euros = 0;
  let contados = 0;
  while (contados + 100 < centimos + 1) {
    contados = contados + 100;
    euros++;
  }
  let resto = 0;
  while (contados + resto < centimos) {
    resto++;
  }
  const textoResto = resto < 10 ? "0" + resto : "" + resto;
  return euros + "," + textoResto + " €";
}

// Aviso cuando no se puede cargar un JSON
function mostrarErrorCarga(selector) {
  $(selector).html(
    `<div class="col-12"><div class="aviso">
      <p>No se ha podido cargar esta sección.</p>
      <p>Recarga la página o vuelve a intentarlo en unos minutos.</p>
    </div></div>`
  );
}

// Busca un elemento de una lista por su id
function buscarPorId(lista, id) {
  for (let elemento of lista) {
    if (elemento.id == id) {
      return elemento;
    }
  }
  return null;
}

// Precio por cantidad
function sumarVeces(precio, veces) {
  let total = 0;
  for (let i = 0; i < veces; i++) {
    total = total + precio;
  }
  return total;
}

// Comprueba si un elemento existe en la página
function existe(id) {
  return document.getElementById(id) == null ? false : true;
}

// Tarjeta de un producto
function htmlTarjeta(producto, nombreCategoria) {
  const ficha = rutaBase + "productos/" + producto.id + ".html";

  let botones = `<a class="boton-borde boton-pequeno" href="${ficha}">Ver ficha</a>`;
  if (existe("carrito")) {
    botones = `<a class="boton-borde boton-pequeno" id="personalizar-${producto.id}" href="#personaliza">Personalizar</a>
               <button class="boton-oscuro boton-pequeno" id="anadir-${producto.id}">Añadir</button>`;
  }

  return `
    <div class="col-md-6 col-lg-4">
      <article class="tarjeta">
        <a class="tarjeta-foto" href="${ficha}" title="Ver la ficha de ${producto.nombre}" style="background-image: url('${rutaBase}${producto.imagen}');"></a>
        <div class="tarjeta-cuerpo">
          <span class="tarjeta-categoria">${nombreCategoria}</span>
          <h3 class="tarjeta-nombre"><a class="tarjeta-enlace" href="${ficha}">${producto.nombre}</a></h3>
          <p class="tarjeta-texto">${producto.descripcion}</p>
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span class="precio">${formatearPrecio(producto.precio)}</span>
            <div class="d-flex gap-2">${botones}</div>
          </div>
        </div>
      </article>
    </div>`;
}

/* ---------- Carrito ---------- */

let carrito = {};

// Añadir al carrito
function anadirAlCarrito(item) {
  if (carrito[item.id] == null) {
    carrito[item.id] = {
      nombre: item.nombre,
      precio: item.precio,
      imagen: item.imagen,
      detalles: item.detalles,
      cantidad: 1
    };
  } else {
    carrito[item.id].cantidad++;
  }
  pintarCarrito();

  $("#aviso-carrito").html("Añadido");
  setTimeout(function () {
    $("#aviso-carrito").html("");
  }, 1500);
}

// Botón +
function sumarUnidad(id) {
  carrito[id].cantidad++;
  pintarCarrito();
}

// Botón −
function quitarUnidad(id) {
  if (carrito[id].cantidad == 1) {
    eliminarDelCarrito(id);
  } else {
    let nuevaCantidad = 0;
    while (nuevaCantidad + 1 < carrito[id].cantidad) {
      nuevaCantidad++;
    }
    carrito[id].cantidad = nuevaCantidad;
    pintarCarrito();
  }
}

// Eliminar una línea del carrito
function eliminarDelCarrito(idEliminar) {
  let nuevoCarrito = {};
  for (let id in carrito) {
    if (id == idEliminar) {
    } else {
      nuevoCarrito[id] = carrito[id];
    }
  }
  carrito = nuevoCarrito;
  pintarCarrito();
}

// Vaciar carrito
function vaciarCarrito() {
  carrito = {};
  pintarCarrito();
}

// Unidades e importe total del carrito
function calcularTotales() {
  let unidades = 0;
  let total = 0;
  for (let id in carrito) {
    unidades = unidades + carrito[id].cantidad;
    total = total + sumarVeces(carrito[id].precio, carrito[id].cantidad);
  }
  return { unidades: unidades, total: total };
}

// Dibuja el carrito
function pintarCarrito() {
  const totales = calcularTotales();
  $("#contador-carrito").html(totales.unidades);
  $("#total-carrito").html(formatearPrecio(totales.total));
  $("#lineas-carrito").empty();

  if (totales.unidades == 0) {
    $("#lineas-carrito").html(`
      <div class="carrito-vacio">
        <img class="carrito-vacio-logo" src="assets/logos/kaffy-simbolo-navy.png" alt="" width="70" height="74">
        <p class="carrito-vacio-titulo">Tu carrito está vacío</p>
        <p class="texto-gris">Añade un café de la carta o crea el tuyo.</p>
        <a class="boton-oscuro w-100 mb-2" href="#carta" id="carrito-ver-carta">Ver la carta</a>
        <a class="boton-borde w-100" href="#personaliza" id="carrito-crear">Crear mi café</a>
      </div>`);
    $("#carrito-ver-carta").click(function () { mostrarTienda(); });
    $("#carrito-crear").click(function () { mostrarTienda(); });
    $("#pie-carrito").css("display", "none");
    return;
  }

  $("#pie-carrito").css("display", "block");

  let n = 0;
  for (let id in carrito) {
    const linea = carrito[id];
    const detalles = linea.detalles == "" ? formatearPrecio(linea.precio) + " la unidad" : linea.detalles;
    $("#lineas-carrito").append(`
      <div class="linea-carrito row g-3">
        <div class="col-auto"><div class="linea-foto" style="background-image: url('${linea.imagen}');"></div></div>
        <div class="col">
          <p class="linea-nombre">${linea.nombre}</p>
          <p class="linea-detalles">${detalles}</p>
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <button class="boton-cantidad" id="menos-${n}" title="Quitar una unidad">−</button>
              <span class="cantidad">${linea.cantidad}</span>
              <button class="boton-cantidad" id="mas-${n}" title="Añadir una unidad">+</button>
            </div>
            <span class="precio">${formatearPrecio(sumarVeces(linea.precio, linea.cantidad))}</span>
          </div>
          <button class="boton-texto mt-2" id="eliminar-${n}">Eliminar</button>
        </div>
      </div>`);

    $("#menos-" + n).click(function () { quitarUnidad(id); });
    $("#mas-" + n).click(function () { sumarUnidad(id); });
    $("#eliminar-" + n).click(function () { eliminarDelCarrito(id); });
    n++;
  }
}

// Finalizar pedido: pantalla de gracias
function finalizarPedido() {
  const totales = calcularTotales();
  if (totales.unidades == 0) {
    return;
  }
  const texto = totales.unidades == 1 ? "1 producto" : totales.unidades + " productos";
  $("#resumen-compra").html("Has pedido " + texto + " por " + formatearPrecio(totales.total) + ".");
  vaciarCarrito();
  $("#principal").css("display", "none");
  $("#pie").css("display", "none");
  $("#gracias-compra").css("display", "block");
}

// Vuelve a mostrar la tienda
function mostrarTienda() {
  $("#principal").css("display", "block");
  $("#pie").css("display", "block");
  $("#gracias-compra").css("display", "none");
}

// Botones del carrito
function iniciarCarrito() {
  pintarCarrito();
  $("#btn-vaciar").click(function () { vaciarCarrito(); });
  $("#btn-finalizar").click(function () { finalizarPedido(); });
  $("#btn-volver-tienda").click(function () {
    mostrarTienda();
    marcarMenu("inicio");
  });
}

/* ---------- Carta ---------- */

let productos = [];
let categorias = [];
let nombresCategorias = {};
let categoriaActiva = "todas";

// Carga productos.json y categorias.json
function cargarCatalogo(alTerminar, selectorError) {
  $.ajax({
    url: rutaBase + "data/productos.json",
    type: "GET",
    dataType: "json",
    success: function (datosProductos) {
      productos = datosProductos;
      $.ajax({
        url: rutaBase + "data/categorias.json",
        type: "GET",
        dataType: "json",
        success: function (datosCategorias) {
          categorias = datosCategorias;
          for (let categoria of categorias) {
            nombresCategorias[categoria.id] = categoria.nombre;
          }
          alTerminar();
        },
        error: function () {
          mostrarErrorCarga(selectorError);
        }
      });
    },
    error: function () {
      mostrarErrorCarga(selectorError);
    }
  });
}

// Botón de filtro
function crearFiltro(id, nombre) {
  const clase = id == categoriaActiva ? "filtro filtro-activo" : "filtro";
  $("#filtros").append(`<button class="${clase}" id="filtro-${id}">${nombre}</button>`);
  $("#filtro-" + id).click(function () {
    categoriaActiva = id;
    pintarFiltros();
    mostrarCarta();
  });
}

// Filtros de la carta
function pintarFiltros() {
  $("#filtros").empty();
  crearFiltro("todas", "Todas");
  for (let categoria of categorias) {
    crearFiltro(categoria.id, categoria.nombre);
  }
}

// Comprueba si un producto entra en el filtro
function pasaElFiltro(producto) {
  if (categoriaActiva == "todas") {
    return true;
  } else if (producto.categoria == categoriaActiva) {
    return true;
  } else {
    return false;
  }
}

// Tarjetas de la carta
function mostrarCarta() {
  $("#lista-productos").empty();
  let cantidad = 0;
  for (let producto of productos) {
    if (pasaElFiltro(producto)) {
      $("#lista-productos").append(htmlTarjeta(producto, nombresCategorias[producto.categoria]));

      $("#anadir-" + producto.id).click(function () {
        anadirAlCarrito({
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          detalles: ""
        });
      });

      $("#personalizar-" + producto.id).click(function () {
        if (seleccion == null) {
          return;
        }
        seleccion = seleccionInicial();
        seleccion.base = producto.base;
        actualizarConfigurador();
      });

      cantidad++;
    }
  }
  $("#resultado-filtro").html(cantidad == 1 ? "1 bebida" : cantidad + " bebidas");
}

// Inicio de la carta
function iniciarCarta() {
  cargarCatalogo(function () {
    pintarFiltros();
    mostrarCarta();
  }, "#lista-productos");
}

/* ---------- Ficha de producto ---------- */

// Detalle del producto
function mostrarDetalle(producto) {
  $("#detalle-producto").html(`
    <div class="row g-4 g-lg-5 align-items-center">
      <div class="col-lg-6">
        <img class="ficha-foto" src="${rutaBase}${producto.imagen}" alt="${producto.nombre}" width="960" height="640">
      </div>
      <div class="col-lg-6">
        <a class="ficha-etiqueta" href="${rutaBase}index.html#carta">${nombresCategorias[producto.categoria]}</a>
        <h1>${producto.nombre}</h1>
        <p class="fs-5">${producto.descripcion}</p>
        <p class="texto-gris">${producto.detalle}</p>
        <span class="precio ficha-precio">${formatearPrecio(producto.precio)}</span>
        <div class="d-flex flex-wrap gap-2">
          <a class="boton-oscuro" href="${rutaBase}index.html#carta">Pedir en la carta</a>
          <a class="boton-borde" href="${rutaBase}index.html#personaliza">Crear mi versión</a>
        </div>
      </div>
    </div>`);
}

// Productos relacionados
function mostrarRelacionados(actual) {
  let mostrados = 0;
  for (let producto of productos) {
    if (mostrados < 3) {
      if (producto.id == actual.id) {
      } else if (producto.categoria == actual.categoria) {
        $("#relacionados").append(htmlTarjeta(producto, nombresCategorias[producto.categoria]));
        mostrados++;
      }
    }
  }
  for (let producto of productos) {
    if (mostrados < 3) {
      if (producto.destacado == true) {
        if (producto.categoria == actual.categoria) {
        } else {
          $("#relacionados").append(htmlTarjeta(producto, nombresCategorias[producto.categoria]));
          mostrados++;
        }
      }
    }
  }
}

// Inicio de la ficha
function iniciarProducto() {
  cargarCatalogo(function () {
    const producto = buscarPorId(productos, idProducto);
    if (producto == null) {
      $("#detalle-producto").html(`
        <div class="aviso">
          <h1>No encontramos este café</h1>
          <a class="boton-oscuro" href="${rutaBase}index.html#carta">Ver la carta</a>
        </div>`);
      $("#seccion-relacionados").css("display", "none");
    } else {
      mostrarDetalle(producto);
      mostrarRelacionados(producto);
    }
  }, "#detalle-producto");
}

/* ---------- Personaliza tu café ---------- */

let opciones = null;
let seleccion = null;

// Café por defecto
function seleccionInicial() {
  let sabores = {};
  for (let sabor of opciones.sabores) {
    sabores[sabor.id] = false;
  }
  let extras = {};
  for (let extra of opciones.extras) {
    extras[extra.id] = false;
  }
  return {
    base: "espresso",
    tamano: "mediano",
    leche: "entera",
    temperatura: "caliente",
    sabores: sabores,
    extras: extras
  };
}

// Comprueba si una opción está elegida
function estaElegida(grupo, id) {
  if (grupo == "sabores") {
    return seleccion.sabores[id];
  } else if (grupo == "extras") {
    return seleccion.extras[id];
  } else {
    return seleccion[grupo] == id;
  }
}

// Precio de cada opción
function textoPrecio(grupo, opcion) {
  if (grupo == "base") {
    return formatearPrecio(opcion.precio);
  }
  const suplemento = opcion.precio == 0 ? "" : "+" + formatearPrecio(opcion.precio);
  if (grupo == "tamano") {
    return opcion.precio == 0 ? opcion.detalle : opcion.detalle + " (" + suplemento + ")";
  }
  return opcion.precio == 0 ? "Sin coste" : suplemento;
}

// Columnas de cada paso
function columnasDe(grupo) {
  switch (grupo) {
    case "tamano":
      return "col-4";
    case "leche":
    case "temperatura":
      return "col-6 col-md-4";
    default:
      return "col-6 col-md-3";
  }
}

// Botones de un paso
function pintarGrupo(grupo, lista, selector, conFoto) {
  $(selector).empty();
  const base = buscarPorId(opciones.bases, seleccion.base);

  for (let opcion of lista) {
    let clase = estaElegida(grupo, opcion.id) ? "opcion opcion-elegida" : "opcion";

    let desactivada = false;
    if (grupo == "temperatura") {
      if (opcion.id == "caliente") {
        if (base.soloFrio == true) {
          desactivada = true;
          clase = "opcion opcion-desactivada";
        }
      }
    }

    const foto = conFoto ? `<span class="d-block opcion-foto" style="background-image: url('${opcion.imagen}');"></span>` : "";
    const marca = estaElegida(grupo, opcion.id) ? " ✓" : "";
    const clasePrecio = estaElegida(grupo, opcion.id) ? "opcion-precio opcion-precio-elegida" : "opcion-precio";
    $(selector).append(`
      <div class="${columnasDe(grupo)}">
        <button class="${clase}" id="opcion-${grupo}-${opcion.id}">
          ${foto}
          <span class="opcion-nombre">${opcion.nombre}${marca}</span>
          <span class="${clasePrecio}">${textoPrecio(grupo, opcion)}</span>
        </button>
      </div>`);

    $("#opcion-" + grupo + "-" + opcion.id).click(function () {
      if (desactivada) {
        return;
      }
      elegirOpcion(grupo, opcion.id);
    });
  }
}

// Elegir una opción
function elegirOpcion(grupo, id) {
  switch (grupo) {
    case "sabores":
    case "extras":
      if (seleccion[grupo][id] == true) {
        seleccion[grupo][id] = false;
      } else {
        seleccion[grupo][id] = true;
      }
      break;
    default:
      seleccion[grupo] = id;
  }
  actualizarConfigurador();
}

// Precio del café
function calcularPrecio() {
  let total = 0;
  total = total + buscarPorId(opciones.bases, seleccion.base).precio;
  total = total + buscarPorId(opciones.tamanos, seleccion.tamano).precio;
  total = total + buscarPorId(opciones.leches, seleccion.leche).precio;
  for (let id in seleccion.sabores) {
    if (seleccion.sabores[id] == true) {
      total = total + buscarPorId(opciones.sabores, id).precio;
    }
  }
  for (let id in seleccion.extras) {
    if (seleccion.extras[id] == true) {
      total = total + buscarPorId(opciones.extras, id).precio;
    }
  }
  return total;
}

// Sabores o extras elegidos
function nombresElegidos(grupo, lista) {
  let texto = "";
  for (let opcion of lista) {
    if (seleccion[grupo][opcion.id] == true) {
      texto = texto + (texto == "" ? "" : ", ") + opcion.nombre;
    }
  }
  return texto == "" ? "Ninguno" : texto;
}

// Resumen "Tu café"
function pintarResumen() {
  const filas = [
    ["Base", buscarPorId(opciones.bases, seleccion.base).nombre],
    ["Tamaño", buscarPorId(opciones.tamanos, seleccion.tamano).nombre],
    ["Leche", buscarPorId(opciones.leches, seleccion.leche).nombre],
    ["Temperatura", buscarPorId(opciones.temperaturas, seleccion.temperatura).nombre],
    ["Sabores", nombresElegidos("sabores", opciones.sabores)],
    ["Extras", nombresElegidos("extras", opciones.extras)]
  ];
  $("#resumen").empty();
  for (let fila of filas) {
    $("#resumen").append(`<li class="fila-resumen"><span class="clave">${fila[0]}</span><span class="valor">${fila[1]}</span></li>`);
  }
  $("#precio-total").html(formatearPrecio(calcularPrecio()));

  $("#resumen-corto").html(buscarPorId(opciones.bases, seleccion.base).nombre + ", " + textoDetalles());
}

// Dibujo del vaso
function pintarVaso() {
  switch (seleccion.tamano) {
    case "pequeno":
      $("#vaso").css("height", "150px");
      $("#vaso").css("width", "105px");
      break;
    case "grande":
      $("#vaso").css("height", "220px");
      $("#vaso").css("width", "132px");
      break;
    default:
      $("#vaso").css("height", "185px");
      $("#vaso").css("width", "120px");
  }

  let cafe = buscarPorId(opciones.bases, seleccion.base).alturaCafe;
  if (seleccion.extras["extra-espresso"] == true) {
    cafe = cafe + 10;
  }
  const nata = seleccion.extras["nata"] == true ? 12 : 0;

  let leche = 0;
  if (seleccion.leche == "sin-leche") {
  } else {
    while (cafe + nata + leche < 88) {
      leche++;
    }
  }
  let aire = 0;
  while (cafe + nata + leche + aire < 100) {
    aire++;
  }

  $("#capa-cafe").css("height", cafe + "%");
  $("#capa-leche").css("height", leche + "%");
  $("#capa-nata").css("height", nata + "%");
  $("#capa-aire").css("height", aire + "%");

  $("#capa-nata").css("border-top-style", nata == 0 ? "none" : "dashed");
  $("#hielo").css("display", seleccion.temperatura == "hielo" ? "inline" : "none");
}

// Redibuja el configurador
function actualizarConfigurador() {
  const base = buscarPorId(opciones.bases, seleccion.base);
  if (base.soloFrio == true) {
    seleccion.temperatura = "hielo";
  }
  pintarGrupo("base", opciones.bases, "#opciones-base", true);
  pintarGrupo("tamano", opciones.tamanos, "#opciones-tamano", false);
  pintarGrupo("leche", opciones.leches, "#opciones-leche", false);
  pintarGrupo("temperatura", opciones.temperaturas, "#opciones-temperatura", false);
  pintarGrupo("sabores", opciones.sabores, "#opciones-sabores", true);
  pintarGrupo("extras", opciones.extras, "#opciones-extras", true);
  pintarResumen();
  pintarVaso();
}

// Texto con lo elegido
function textoDetalles() {
  let detalles = buscarPorId(opciones.tamanos, seleccion.tamano).nombre + ", " +
                 buscarPorId(opciones.leches, seleccion.leche).nombre + ", " +
                 buscarPorId(opciones.temperaturas, seleccion.temperatura).nombre;
  const sabores = nombresElegidos("sabores", opciones.sabores);
  const extras = nombresElegidos("extras", opciones.extras);
  if (sabores == "Ninguno") {
  } else {
    detalles = detalles + ". Sabores: " + sabores;
  }
  if (extras == "Ninguno") {
  } else {
    detalles = detalles + ". Extras: " + extras;
  }
  return detalles;
}

// Añadir el café personalizado al carrito
function anadirPersonalizado() {
  const base = buscarPorId(opciones.bases, seleccion.base);
  const detalles = textoDetalles();

  anadirAlCarrito({
    id: "personalizado: " + base.nombre + ", " + detalles,
    nombre: base.nombre + " personalizado",
    precio: calcularPrecio(),
    imagen: base.imagen,
    detalles: detalles
  });
}

// Inicio del configurador
function iniciarConfigurador() {
  $.ajax({
    url: rutaBase + "data/opciones.json",
    type: "GET",
    dataType: "json",
    success: function (datos) {
      opciones = datos;
      seleccion = seleccionInicial();
      actualizarConfigurador();
    },
    error: function () {
      mostrarErrorCarga("#mensaje-configurador");
      $(".panel-resumen").css("display", "none");
    }
  });

  $("#btn-anadir-personalizado").click(function () { anadirPersonalizado(); });
  $("#btn-reiniciar").click(function () {
    seleccion = seleccionInicial();
    actualizarConfigurador();
  });
}

/* ---------- Menú ---------- */

const secciones = ["inicio", "filosofia", "carta", "personaliza", "contacto"];

// Marca la sección del menú
function marcarMenu(seccion) {
  $(".menu-enlace").css("background-color", "transparent");
  $(".menu-enlace").css("color", "");
  $("#menu-" + seccion).css("background-color", "#F9CE90");
  $("#menu-" + seccion).css("color", "#181B34");
}

// Inicio del menú
function iniciarMenu() {
  marcarMenu("inicio");
  for (let seccion of secciones) {
    $("#menu-" + seccion).click(function () {
      mostrarTienda();
      marcarMenu(seccion);
    });
  }
  $(".navbar-brand").click(function () {
    mostrarTienda();
    marcarMenu("inicio");
  });
}

/* ---------- Créditos ---------- */

let creditosCargados = false;

// Créditos de las imágenes
function cargarCreditos() {
  if (creditosCargados) {
    return;
  }
  $.ajax({
    url: rutaBase + "data/creditos.json",
    type: "GET",
    dataType: "json",
    success: function (creditos) {
      creditosCargados = true;
      for (let credito of creditos) {
        $("#lista-creditos").append(
          `<li><a href="${credito.url}" target="_blank">${credito.titulo}</a>, de ${credito.autor}.
           Licencia <a href="${credito.licencia_url}" target="_blank">${credito.licencia}</a>. Archivo: ${credito.archivo}</li>`
        );
      }
    },
    error: function () {
      $("#lista-creditos").html("<li>No se han podido cargar los créditos.</li>");
    }
  });
}

/* ---------- Arranque ---------- */

$(function () {
  $("#btn-creditos").click(function () { cargarCreditos(); });

  if (existe("menu-inicio")) {
    iniciarMenu();
  }
  if (existe("carrito")) {
    iniciarCarrito();
  }
  if (existe("lista-productos")) {
    iniciarCarta();
  }
  if (existe("personaliza")) {
    iniciarConfigurador();
  }

  if (existe("detalle-producto")) {
    iniciarProducto();
  }
});
