const { randomBytes } = require('node:crypto');

const CATALOG = Object.freeze({
  'standard-v4': { name: 'Starlink Standard 4 x', price: 1199000, stock: 1 },
  'mini-x': { name: 'Starlink Mini X', price: 459900, stock: 99 },
  'standard-wall': { name: 'Soporte de pared para Standard v4', price: null, stock: 99 },
  'standard-pipe': { name: 'Adaptador de tubo para Standard v4', price: null, stock: 99 },
  'mini-wall': { name: 'Soporte de pared para Mini', price: null, stock: 99 },
  'mini-travel': { name: 'Kit de viaje Mini', price: null, stock: 99 },
  'power-bank': { name: 'Power Bank Imenso IMS-618S de 60.000 mAh y 100W de potencia', price: 299900, stock: 99 },
  'peakdo-linkpower-1': { name: 'Power Bank Peakdo Linkpower 1 27.500 mAh para Starlink Mini', price: 450000, stock: 99 },
  'apowking-r100': { name: 'Generador Solar Apowking de 200 W de Pico, 100 W de Potencia', price: 565518, stock: 99 },
  'ecoflow-river-2-max': { name: 'Estación de energía portátil EcoFlow RIVER 2 Max 500 W', price: 1500000, stock: 99 },
  'anker-solix-c200-dc': { name: 'Estación de Energía Portátil Anker SOLIX C200 DC, 192Wh, 200W', price: 759400, stock: 99 },
  'mini-fixed-mount': { name: 'Soporte de montaje fijo Starlink Mini con brazo largo ajustable para canal de acero, adaptador para pared y techo', price: 150000, stock: 99 },
  'starlink-mini-rv-mount': { name: 'Kit de Montaje para Starlink Mini para RV, Yate, Caravana - Soporte para Techo y Abrazadera para Poste con Tubo de Aleación de Aluminio', price: 150000, stock: 99 },
  'starlink-pivot-mount': { name: 'Soporte Giratorio Metálico Pivot Starlink V4 Gen 3 Gris Oscuro', price: 239900, stock: 99 },
  'starlink-mini-roof-swivel': { name: 'Soporte Giratorio Starlink Mini Para Techo', price: 128690, stock: 99 },
  'dc-extension-cable-55x21-5m': { name: 'Cable de extensión de alimentación de CC de 5,5 mm x 2,1 mm, con conectores macho y hembra de cobre puro — 5 metros', price: 65000, stock: 99 },
  'dc-extension-cable-55x21': { name: 'Cable de extensión de alimentación de CC de 5,5 mm x 2,1 mm, con conectores macho y hembra de cobre puro — 10 metros', price: 105000, stock: 99 },
  ventosa: { name: 'Soporte ventosa para Starlink Mini', price: 120000, stock: 99 },
  'ethernet-adapter': { name: 'Starlink Ethernet Satelital Red Adapter', price: 115000, stock: 99 },
  'starlink-router-mini-g4': { name: 'Starlink Router Mini G4 Doble Banda 2.4 Y 5 Ghz Blanco', price: 259900, stock: 99 },
  'router-starlink-standard-v4-gen3-wifi6': { name: 'Router Starlink - Standard V4 Gen 3 Wifi 6', price: 550000, stock: 99 },
  'mini-usbc-dc-cable': { name: 'Cable de Poder USB-C a DC 5.5 mm para Starlink Mini 5 m Gris VTA', price: 88900, stock: 99 },
  'starlink-v4-gen3-mini-cable': { name: 'Cable Para Starlink Estándar V4 Gen 3 Y Mini 5 Metros', price: 105000, stock: 99 },
  'starlink-v4-gen3-mini-cable-15m': { name: 'Cable Para Starlink Estándar V4 Gen 3 Y Mini 15 Metros', price: 250000, stock: 99 },
  'cable-starlink-gen3-100m': { name: 'Cable Starlink Gen 3 100m estándar 4/4X/V3/V4/V5/Mini', price: 495000, stock: 99 },
  'vantisan-car-charger': { name: 'Vantisan Cargador Coche Cable 12-48v Para Starlink Mini 5mts', price: 46400, stock: 99 },
  'starlink-mini-ac-adapter': { name: 'Adaptador de CA para cargador de pared Starlink Mini, fuente de alimentación de 110–240 V AC a 30 V DC compatible con Starlink Mini 12 V', price: 120000, stock: 99 },
  'starlink-mini-router-utr251-9v-adapter': { name: 'Adaptador AC-DC para cargar Starlink Mini Router UTR-251 Extensor WiFi 9VDC 9V 9.0 voltios Cable adaptador de fuente de alimentación', price: 88000, stock: 99 },
  'starlink-mini-backpack': { name: 'Mini mochila Starlink, estuche protector de carcasa dura y organizador de accesorios con cerradura TSA y puertos de carga', price: 240000, stock: 99 },
  'starlink-mini-magnetic-mount': { name: 'Soporte Magnético para Starlink Mini, accesorios para montaje en techo de auto, kit de montaje para techo solar', price: 240000, stock: 99 },
  'starlink-mini-battery-cable-5m': { name: 'Cable de Alimentación para Batería Starlink Mini de 5 m, adaptador 12–24 V con anillo de sellado, fusible e interruptor', price: 70000, stock: 99 },
  'starlink-mini-battery-cable-10m': { name: 'Cable de Alimentación para Batería Starlink Mini de 10 m, adaptador 12–24 V con anillo de sellado, fusible e interruptor', price: 130000, stock: 99 },
});

function getSiteUrl() {
  const configured = process.env.SITE_URL;
  if (!configured) throw new Error('Configura SITE_URL en las variables de entorno de Vercel.');

  const url = new URL(configured);
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && isLocal)) {
    throw new Error('SITE_URL debe usar HTTPS.');
  }
  return url.origin;
}

module.exports = async function createNequiPaymentLink(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const identityKey = process.env.BOLD_IDENTITY_KEY;
  if (!identityKey) return res.status(503).json({ error: 'Configura la llave de identidad de Bold en Vercel para habilitar los pagos con Nequi.' });

  try {
    const receivedItems = req.body?.items;
    if (!Array.isArray(receivedItems) || receivedItems.length === 0 || receivedItems.length > 20) {
      return res.status(400).json({ error: 'El carrito no tiene productos válidos.' });
    }

    const quantities = new Map();
    for (const item of receivedItems) {
      if (typeof item?.id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        return res.status(400).json({ error: 'Hay cantidades inválidas en el carrito.' });
      }
      quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity);
    }

    const items = [];
    let amount = 0;
    for (const [id, quantity] of quantities) {
      if (!Object.prototype.hasOwnProperty.call(CATALOG, id)) {
        return res.status(400).json({ error: 'El carrito contiene un producto desconocido.' });
      }
      const product = CATALOG[id];
      if (product.price === null) return res.status(400).json({ error: `${product.name} todavía no tiene un precio publicado.` });
      if (quantity > product.stock) return res.status(400).json({ error: `${product.name} no tiene unidades suficientes disponibles.` });
      amount += product.price * quantity;
      items.push({ name: product.name, quantity });
    }

    if (!Number.isSafeInteger(amount) || amount < 1000) {
      return res.status(400).json({ error: 'El total debe ser de al menos $1.000 COP para pagar con Nequi.' });
    }
    if (amount > 10000000) {
      return res.status(400).json({ error: 'Nequi permite pagos de hasta $10.000.000 COP por transacción. Elige Bold para pagar este carrito.' });
    }

    const orderId = `SC-NQ-${Date.now().toString(36).toUpperCase()}-${randomBytes(6).toString('hex').toUpperCase()}`;
    const description = `Compra Starlink: ${items.map(item => `${item.name} x${item.quantity}`).join(', ')}`.slice(0, 100);
    const siteUrl = getSiteUrl();
    const response = await fetch('https://integrations.api.bold.co/online/link/v1', {
      method: 'POST',
      headers: {
        Authorization: `x-api-key ${identityKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        amount_type: 'CLOSE',
        amount: { currency: 'COP', total_amount: amount, tip_amount: 0 },
        reference: orderId,
        description,
        callback_url: new URL('/?pago=nequi', siteUrl).toString(),
        payment_methods: ['NEQUI'],
      }),
      cache: 'no-store',
    });

    const result = await response.json().catch(() => ({}));
    const payload = result.payload || result;
    const paymentLink = typeof payload.payment_link === 'string' ? payload.payment_link : '';
    const paymentUrl = typeof payload.url === 'string' ? payload.url : '';
    let parsedPaymentUrl;
    try { parsedPaymentUrl = new URL(paymentUrl); } catch (error) { parsedPaymentUrl = null; }

    if (!response.ok || !paymentLink || !parsedPaymentUrl || parsedPaymentUrl.protocol !== 'https:' || parsedPaymentUrl.hostname !== 'checkout.bold.co') {
      if (response.status === 401 || response.status === 403) {
        return res.status(503).json({ error: 'Bold no habilitó API Link para esta llave. Confirma con Bold que la creación de links por API esté activa en tu cuenta.' });
      }
      return res.status(502).json({ error: 'Bold no pudo crear el pago con Nequi. Inténtalo de nuevo o paga con Bold.' });
    }

    return res.status(200).json({ orderId, amount, paymentLink, url: parsedPaymentUrl.toString() });
  } catch (error) {
    const status = error.message?.includes('SITE_URL') || error.message?.includes('HTTPS') ? 503 : 500;
    return res.status(status).json({ error: status === 503 ? error.message : 'No pudimos preparar el pago con Nequi. Inténtalo nuevamente.' });
  }
};
