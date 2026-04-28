// ============================
// BASE DE INVENTARIO
// ============================

let inventario = JSON.parse(localStorage.getItem("inventario")) || [];


// ============================
// REGISTRAR MEDICAMENTO
// ============================

function registrarMedicamento(){

let codigo = document.getElementById("codigo").value;
let nombre = document.getElementById("nombre").value;
let precio = parseFloat(document.getElementById("precio").value);
let lote = document.getElementById("lote").value;
let caducidad = document.getElementById("caducidad").value;
let cantidad = parseInt(document.getElementById("cantidad").value);

if(!codigo || !nombre || !precio || !lote || !caducidad || !cantidad){
Swal.fire("Error","Complete todos los campos","error");
return;
}

fetch("http://localhost:3000/inventario",{
method:"POST",
headers:{ "Content-Type":"application/json" },
body: JSON.stringify({
    codigo,nombre,precio,lote,caducidad,cantidad
})
})
.then(res => res.json())
.then(data => {

    if(data.success){

        Swal.fire("Registrado","Medicamento agregado","success");

        // 🔥 ESTA ES LA CLAVE
        cargarInventario();

        // 🔄 limpiar campos
        document.getElementById("codigo").value = "";
        document.getElementById("nombre").value = "";
        document.getElementById("precio").value = "";
        document.getElementById("lote").value = "";
        document.getElementById("caducidad").value = "";
        document.getElementById("cantidad").value = "";

    }else{
        Swal.fire("Error",data.mensaje,"error");
    }

})
.catch(()=>{
    Swal.fire("Error","No conecta con el servidor","error");
});

}

// ============================
// Cargar Inventario
// ============================
function cargarInventario(){

let tabla = document.getElementById("tablaInventario");
if(!tabla) return;

tabla.innerHTML = "";

// 🔥 FETCH
fetch("http://localhost:3000/inventario")
.then(res => res.json())
.then(data => {

console.log("DATA:", data); // 👈 DEBUG

inventario = data;

let hoy = new Date();

inventario.forEach((m,i)=>{

// 🔥 FECHA CORREGIDA (PROBLEMA REAL)
let fechaCad = m.caducidad 
? new Date(m.caducidad.split("T")[0]) 
: null;

// 🔥 CALCULO SEGURO
let dias = fechaCad 
? Math.floor((fechaCad - hoy)/(1000*60*60*24))
: null;

// 🔥 ESTADO
let estado="Sin fecha", clase="normal";

if(dias !== null && dias < 0){
estado="Caducado";
clase="caducado";
}
else if(dias !== null && dias <= 30){
estado="Próximo";
clase="proximo";
}
else if(dias !== null){
estado="Vigente";
clase="normal";
}

// 🔥 VALORES NUMÉRICOS SEGUROS
let precio = parseFloat(m.precio) || 0;
let cantidad = parseInt(m.cantidad) || 0;

// 🔥 STOCK BAJO
let claseStock = cantidad <= 10 ? "bajo" : "";

// 🔥 OTROS CAMPOS
let lote = m.lote || "-";

// 🔥 FECHA BONITA
let fechaBonita = fechaCad 
? fechaCad.toLocaleDateString() 
: "N/A";

// 🔥 RENDER
tabla.innerHTML += `
<tr>
<td>${m.codigo}</td>
<td>${m.nombre}</td>
<td>${lote}</td>
<td class="${clase}">${fechaBonita}</td>
<td>$${precio}</td>
<td class="${claseStock}">${cantidad}</td>
<td>${estado}</td>
<td>
<button class="btn-detalle" onclick="verDetalle(${i})">Detalle</button>
<button onclick="editarMedicamento(${i})">Editar</button>
<button class="btn-eliminar" onclick="eliminarMedicamento(${i})">Eliminar</button>
</td>
</tr>
`;

});

})
.catch((error)=>{
console.error("ERROR FETCH:", error);
Swal.fire("Error","No conecta con el servidor","error");
});

}

// ============================
// DETALLE
// ============================

function verDetalle(index){

let m = inventario[index];

Swal.fire(
"Detalle medicamento",
"Codigo: "+m.codigo+
"<br>Nombre: "+m.nombre+
"<br>Lote: "+m.lote+
"<br>Caducidad: "+m.caducidad+
"<br>Precio: $"+m.precio+
"<br>Cantidad: "+m.cantidad,
"info"
);

}



// ============================
// ELIMINAR
// ============================

function eliminarMedicamento(index){

Swal.fire({
title:"Eliminar medicamento?",
icon:"warning",
showCancelButton:true
}).then((r)=>{

if(r.isConfirmed){

inventario.splice(index,1);

localStorage.setItem("inventario",JSON.stringify(inventario));

cargarInventario();

}

});

}



// ============================
// VENTA
// ============================

let productoActual = null;

function buscarVenta(){

let texto = document.getElementById("busquedaVenta").value.toLowerCase();
let lista = document.getElementById("resultadosVenta");

if(!lista) return;

lista.innerHTML="";

inventario.forEach((m,i)=>{

if(
m.nombre.toLowerCase().includes(texto) ||
m.codigo.toString().includes(texto)
){

let li = document.createElement("li");

li.innerHTML = `${m.nombre} - $${m.precio} (Stock:${m.cantidad})`;

li.onclick = ()=> seleccionarProducto(i);

lista.appendChild(li);

}

});

}



function seleccionarProducto(index){

productoActual = inventario[index];

document.getElementById("nombreVenta").innerText = productoActual.nombre;
document.getElementById("precioVenta").innerText = "$"+productoActual.precio;

}



// ============================
// CARRITO
// ============================

let carrito = [];
let total = 0;



// ============================
// AGREGAR VENTA PRO
// ============================

function agregarVenta(){

if(!productoActual){
Swal.fire("Error","Selecciona un producto","error");
return;
}

let hoy = new Date();
let fechaCad = new Date(productoActual.caducidad);
let dias = (fechaCad - hoy)/(1000*60*60*24);

// ❌ CADUCADO
if(dias < 0){
Swal.fire("Error","Medicamento caducado","error");
return;
}

// ⚠ PRÓXIMO
if(dias <= 30){
Swal.fire("Advertencia","Producto próximo a caducar","warning");
}

if(productoActual.cantidad <= 0){
Swal.fire("Error","Sin stock","error");
return;
}

productoActual.cantidad--;

localStorage.setItem("inventario",JSON.stringify(inventario));

carrito.push(productoActual);

total += productoActual.precio;

let lista = document.getElementById("carrito");

let li = document.createElement("li");
li.innerText = productoActual.nombre + " - $" + productoActual.precio;

lista.appendChild(li);

document.getElementById("totalVenta").innerText = total;

}



// ============================
// FINALIZAR VENTA
// ============================

function finalizarVenta(){

if(carrito.length == 0){
Swal.fire("Error","No hay productos","error");
return;
}

Swal.fire("Venta realizada","","success");

generarTicketCarrito();

}



// ============================
// TICKET
// ============================

function generarTicketCarrito(){

let fecha = new Date().toLocaleString();

let texto = "Farmacia Sistema\n\n";

carrito.forEach(p=>{
texto += p.nombre+" - $"+p.precio+"\n";
});

texto += "\nTotal: $"+total;
texto += "\nFecha: "+fecha;

localStorage.setItem("ticket",texto);

window.location.href="ticket.html";

}



// ============================
// MOSTRAR TICKET
// ============================

function mostrarTicket(){

let area = document.getElementById("ticket");

if(!area) return;

area.innerText = localStorage.getItem("ticket");

}



// ============================
// CADUCADOS
// ============================

function cargarCaducados(){

let tabla = document.getElementById("tablaCaducados");

if(!tabla) return;

tabla.innerHTML="";

let hoy = new Date();

inventario.forEach((m,i)=>{

if(new Date(m.caducidad) < hoy){

tabla.innerHTML+=`
<tr>
<td>${m.nombre}</td>
<td>${m.lote}</td>
<td>${m.caducidad}</td>
<td><button onclick="retirarCaducado(${i})">Retirar</button></td>
</tr>
`;

}

});

}



function retirarCaducado(index){

inventario.splice(index,1);

localStorage.setItem("inventario",JSON.stringify(inventario));

location.reload();

}



// ============================
// DASHBOARD
// ============================

function cargarDashboard(){

let totalMedicamentos = inventario.length;
let totalStock = 0;
let caducados = 0;

let hoy = new Date();

inventario.forEach(m=>{
totalStock += parseInt(m.cantidad);
if(new Date(m.caducidad) < hoy) caducados++;
});

document.getElementById("totalMedicamentos").innerText = totalMedicamentos;
document.getElementById("totalStock").innerText = totalStock;
document.getElementById("medCaducados").innerText = caducados;

graficaInventario();

}



// ============================
// GRAFICA
// ============================

function graficaInventario(){

let nombres = inventario.map(m => m.nombre);
let cantidades = inventario.map(m => m.cantidad);

let ctx = document.getElementById("graficaInventario");

if(!ctx) return;

new Chart(ctx,{
type:'bar',
data:{
labels:nombres,
datasets:[{
label:'Cantidad',
data:cantidades,
backgroundColor:'#27ae60'
}]
}
});

}



// ============================
// PDF
// ============================

function exportarPDF(){

const { jsPDF } = window.jspdf;

let doc = new jsPDF();

doc.text("Inventario Farmacia",20,20);

let y=40;

inventario.forEach(m=>{
doc.text(
m.codigo+" | "+m.nombre+
" | "+m.lote+
" | "+m.caducidad+
" | $"+m.precio+
" | "+m.cantidad,
20,y
);
y+=10;
});

doc.save("inventario.pdf");

}

// ============================
// Editar medicamento 
// ============================

function editarMedicamento(index){

let m = inventario[index];

Swal.fire({
title:"Editar medicamento",
html: `
<input id="editNombre" class="swal2-input" value="${m.nombre}">
<input id="editPrecio" type="number" class="swal2-input" value="${m.precio}">
<input id="editLote" class="swal2-input" value="${m.lote}">
<input id="editCaducidad" type="date" class="swal2-input" value="${m.caducidad}">
<input id="editCantidad" type="number" class="swal2-input" value="${m.cantidad}">
`,
showCancelButton:true,
confirmButtonText:"Guardar"
}).then((result)=>{

if(result.isConfirmed){

let nombre = document.getElementById("editNombre").value;
let precio = document.getElementById("editPrecio").value;
let lote = document.getElementById("editLote").value;
let caducidad = document.getElementById("editCaducidad").value;
let cantidad = document.getElementById("editCantidad").value;

fetch(`http://localhost:3000/inventario/${m.codigo}`,{
method:"PUT",
headers:{
"Content-Type":"application/json"
},
body: JSON.stringify({
nombre,precio,lote,caducidad,cantidad
})
})
.then(res=>res.json())
.then(data=>{
if(data.success){
Swal.fire("Actualizado","","success");
cargarInventario();
}
});

}

});

}

// =====================
// REGISTRAR VENTA
// =====================

app.post("/ventas", async (req, res) => {

    const { producto, precio } = req.body;

    try {

        await pool.query(
            "INSERT INTO ventas (producto, precio) VALUES ($1,$2)",
            [producto, precio]
        );

        res.json({ success: true });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error servidor");
    }

});

// =====================
// VER VENTAS
// =====================

app.get("/ventas", async (req, res) => {

    try {

        const result = await pool.query("SELECT * FROM ventas ORDER BY id DESC");
        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error servidor");
    }

});