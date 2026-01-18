const API_URL = "http://localhost:3000/servidores";
const form = document.getElementById("formServidor");
const contenedorCards = document.getElementById("contenedorCards");

//Iniciar la página (GET)
document.addEventListener("DOMContentLoaded", cargarServidores);

async function cargarServidores() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Error al cargar servidores");
    
    const servidores = await response.json();
    
    contenedorCards.innerHTML = ""; // Limpiamos tarjetas 
    
    servidores.forEach(serv => {
      const card = document.createElement("div");
      card.classList.add("card");
      
      card.innerHTML = `
        <h3>${serv.nombre}</h3>
        <p><strong>CPU:</strong> ${serv.cpu} núcleos</p>
        <p><strong>RAM:</strong> ${serv.ram} GB</p>
        <p><strong>Almacenamiento:</strong> ${serv.almacenamiento}</p>
        <p><strong>Presupuesto estimado:</strong> ${serv.presupuesto || 'N/A'} €</p>
        <button class="delete-btn" data-id="${serv.id}">×</button>
      `;
      
      contenedorCards.appendChild(card);
    });

    // boton borrar de las tarjetas creadas
    document.querySelectorAll(".delete-btn").forEach(btn => {
      btn.addEventListener("click", borrarServidor);
    });

  } catch (error) {
    console.error("Error cargando servidores:", error);
    contenedorCards.innerHTML = "<p style='color:red;'>Error al cargar los servidores. ¿Está corriendo json-server?</p>";
  }
}

// Función para borrar 
async function borrarServidor(e) {
  if (!confirm("¿Seguro que quieres eliminar este servidor?")) return;

  const id = e.target.dataset.id;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) throw new Error("Error al eliminar");

    // Recargamos la lista sin refrescar página
    cargarServidores();
  } catch (error) {
    console.error("Error al borrar:", error);
    alert("No se pudo eliminar el servidor. Intenta de nuevo.");
  }
}

// Funcion que calcula el presupuesto (imaginario)
function calcularPresupuesto(cpu, ram, almacenamiento) {
  const costeCPU = cpu * 45;         // € por núcleo
  const costeRAM = ram * 35;         // € por GB
  const costeDisco = almacenamiento === "SSD" ? 150 : 80;

  return costeCPU + costeRAM + costeDisco;
}

// Añadimos nuevo Server (POST)
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const cpu = parseInt(document.getElementById("cpu").value);
  const ram = parseInt(document.getElementById("ram").value);
  const almacenamiento = document.getElementById("almacenamiento").value;

  // Validaciones extra
  if (!nombre || cpu < 2 || ram < 4 || !almacenamiento) {
    alert("Completa todos los campos correctamente.\nCPU ≥ 2, RAM ≥ 4GB");
    return;
  }

  const presupuesto = calcularPresupuesto(cpu, ram, almacenamiento);

  if (presupuesto > 700) {
    alert(`El presupuesto estimado de ${presupuesto}€ supera el límite que es de 700€\nNo se puede añadir esta configuración, intentelo de nuevo .`);
    alert('Gracias por su paciencia');
    return;
  }

  const nuevoServidor = {
    nombre,
    cpu,
    ram,
    almacenamiento,
    presupuesto,              // Guardamos el cálculo para mostrarlo
    fecha: new Date().toISOString().split("T")[0]  // Opcional, para registro
  };

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoServidor)
    });

    if (!response.ok) throw new Error("Error al guardar");

    form.reset();           // Limpia el formulario
    cargarServidores();     // Actualiza la lista

    alert(`Servidor añadido correctamente. Presupuesto: ${presupuesto}€`);
  } catch (error) {
    console.error("Error al guardar:", error);
    alert("No se pudo añadir el servidor. Revisa la consola.");
  }
});