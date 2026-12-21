require('dotenv').config();
const express = require('express');
const app = express();

app.use(express.json());

const menu = `✨ BIENVENIDO A LESS NOVA STREAMING ✨

📺 1. Catálogo de plataformas
💰 2. Lista de precios
🛒 3. Realizar una compra
💳 4. Métodos de pago
🛡️ 5. Garantías
👩‍💻 6. Administrador

Escribe el número de la opción deseada.`;

function responder(mensaje) {
  switch (String(mensaje).trim().toLowerCase()) {
    case '1':
      return '📺 Netflix, Disney+, Max, Prime Video y más. Consulta disponibilidad.';
    case '2':
      return '💰 Consulta nuestra lista de precios con un administrador.';
    case '3':
      return '🛒 Escribe la plataforma que deseas comprar.';
    case '4':
      return '💳 Solicita los datos de pago al administrador.';
    case '5':
      return '🛡️ La garantía depende del servicio contratado.';
    case '6':
      return '👩‍💻 Solicita atención de un administrador.';
    default:
      return menu;
  }
}

app.get('/', (req, res) => {
  res.send('Bot Less Nova Streaming activo');
});

app.post('/mensaje', (req, res) => {
  res.json({
    respuesta: responder(req.body.mensaje || '')
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log('Bot activo en puerto ' + PORT);
});
