require('dotenv').config();
const express = require('express');
const { google } = require('googleapis');

const app = express();
app.use(express.json());

async function inventario() {
  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });

  const sheets = google.sheets({
    version: 'v4',
    auth
  });

  const resultado = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.SPREADSHEET_ID,
    range: "'Hoja 1'!A2:D"
  });

  return (resultado.data.values || []).filter(fila => fila[0]);
}

async function registrarPedido(fila) {
  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });

  const sheets = google.sheets({
    version: 'v4',
    auth
  });

  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.SPREADSHEET_ID,
    range: 'PEDIDOS!A1',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [fila]
      
    }  });}
const menu  = `✨ BIENVENIDO A LESS NOVA STREAMING ✨
📺 1. Catálogo de plataformas
💰 2. Lista de precios
🛒 3. Realizar una compra
💳 4. Métodos de pago
🛡️ 5. Garantías
👩‍💻 6. Administrador

Escribe el número de la opción deseada.`;

async function responder(mensaje) { 
    const partes = String(mensaje).split('|').map(p => p.trim());
  if (partes[0].toUpperCase() === 'CONFIRMAR') {
    return '🔒 Confirmación de pagos reservada al administrador.';
  }
  if (partes[0].toUpperCase() === 'COMPRAR') {
    if (partes.length !== 4 || partes.slice(1).some(p => !p)) {
      return '⚠️ Formato incorrecto. Escribe: COMPRAR | Nombre | Teléfono | Plataforma';
    }

    const nombre = partes[1];
    const telefono = partes[2];
    const plataforma = partes[3];

    try {
      const datos = await inventario();
const producto = datos.find(f =>
  String(f[0]).trim().toLowerCase() === plataforma.toLowerCase()
);

if (!producto) {
  return '⚠️ Plataforma no disponible en el catálogo.';
}

const precio = producto[1];
const estado = 'PENDIENTE';
const metodoPago = 'POR DEFINIR';
const folio = 'LN-' + require('crypto').randomUUID();
      await registrarPedido([
        new Date().toLocaleString('es-MX', {
          timeZone: 'America/Mexico_City'
        }),
        nombre,
        telefono,
        plataforma,
        precio,
estado,
metodoPago,
folio
      ]);

    return `✨ LESS NOVA STREAMING ✨

✅ Pedido registrado correctamente.

👤 Cliente: ${nombre}
📺 Plataforma: ${plataforma}
💰 Total: $${precio} MXN
🧾 Folio: ${folio}
⏳ Estado: ${estado}

💳 Escribe 4 para consultar los métodos de pago.

💗 Gracias por tu preferencia.`;
    } catch (error) {
      console.error(error);
      return '⚠️ No se pudo registrar el pedido. Contacta al administrador.';
    }
  }
  switch (String(mensaje).trim().toLowerCase()) {
    case '1': {
      const datos = await inventario();
      return '📺 CATÁLOGO DISPONIBLE\n\n' +
        datos.map(f => `${f[0]} | Stock: ${f[2] || 0}`).join('\n');
    }

    case '2': {
      const datos = await inventario();
      return '💰 LISTA DE PRECIOS\n✨ LESS NOVA STREAMING ✨\n\n' +
        datos.map(f => `📺 ${f[0]}\n💵 Precio: $${f[1]} MXN\n📦 Stock: ${f[2] || 0}\n🛡️ Garantía: ${f[3] || 'Consultar'}`).join('\n\n');
    }

   case '3':
  return '🛒 REALIZAR UNA COMPRA\n\nEnvía tu pedido con el siguiente formato:\n\nCOMPRAR | Nombre | Teléfono | Plataforma\n\nEjemplo:\nCOMPRAR | Ana | 5500000000 | Netflix'; 
    

    case '4':
  return `✨ LESS NOVA STREAMING ✨

💳 MÉTODOS DE PAGO

🏦 Banco: ${process.env.BANCO || 'Por configurar'}
👤 Titular: ${process.env.TITULAR || 'Por configurar'}
💳 Cuenta: ${process.env.CUENTA || 'Por configurar'}

📸 Envía tu comprobante de pago junto con el folio de tu pedido al administrador.

⚠️ Tu pedido será confirmado después de verificar el pago.

💗 Gracias por tu preferencia.`;    

    case '5': {
      const datos = await inventario();
      return '🛡️ GARANTÍAS\n\n' +
        datos.map(f => `${f[0]}: ${f[3] || 'Consultar'}`).join('\n');
    }

    case '6':
      return '👩‍💻 Solicita atención de un administrador.';

    default:
      return menu;
  }
}

app.get('/', (req, res) => {
  res.send('Bot Less Nova Streaming activo');
});
app.post('/confirmar', async (req, res) => {
  const token = req.get('x-admin-token');

  if (!process.env.ADMIN_TOKEN ||
      token !== process.env.ADMIN_TOKEN) {
    return res.status(403).json({
      respuesta: '🔒 Acceso no autorizado.'
    });
  }

  const folio = String(req.body?.folio || '').trim();

  if (!folio) {
    return res.status(400).json({
      respuesta: '⚠️ Debes ingresar el folio.'
    });
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const sheets = google.sheets({
      version: 'v4',
      auth
    });

    const datos = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.SPREADSHEET_ID,
      range: 'PEDIDOS!A2:H'
    });

    const filas = datos.data.values || [];
    const indice = filas.findIndex(f => f[7] === folio);

    if (indice === -1) {
      return res.status(404).json({
        respuesta: '⚠️ Folio no encontrado.'
      });
    }

    if (filas[indice][5] !== 'PENDIENTE') {
      return res.status(409).json({
        respuesta: '⚠️ El pedido no está pendiente.'
      });
    }

    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.SPREADSHEET_ID,
      range: `PEDIDOS!F${indice + 2}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [['PAGADO']]
      }
    });

  return res.json({
  respuesta: '✅ Pago confirmado correctamente.',
  folio,
  estado: 'PAGADO',
  notificacion: `✨ LESS NOVA STREAMING ✨

✅ ¡PAGO CONFIRMADO!

🧾 Folio: ${folio}
🟢 Estado: PAGADO

💖 Gracias por tu compra y por confiar en nosotros.`
});

  } catch (error) {
  console.error('Error al confirmar:', error.code);
  return res.status(500).json({
      respuesta: '⚠️ No se pudo confirmar el pago.'
    });
  }
});
app.post('/mensaje', async (req, res) => {
  try {
    const respuesta = await responder(req.body?.mensaje || '');
    res.json({ respuesta });
  } catch (error) {
    console.error('Error de inventario:', error.code || error.name);
    res.status(500).json({
      respuesta: 'No se pudo consultar el inventario. Intenta más tarde.'
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log('Bot activo en puerto ' + PORT);
});
