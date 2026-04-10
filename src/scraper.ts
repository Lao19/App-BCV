import axios from 'axios';
import * as cheerio from 'cheerio';

export async function fetchRates() {
  try {
    // 1. Obtener BCV
    const { data: bcvHtml } = await axios.get('https://www.bcv.org.ve/', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(bcvHtml);
    
    const bcvDolar = $('#dolar strong').text().trim().replace(',', '.');
    const bcvEuro = $('#euro strong').text().trim().replace(',', '.');

    // 2. Obtener Binance P2P (Precio promedio de compra)
    const binanceRes = await axios.post('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', {
      asset: "USDT",
      fiat: "VES",
      merchantCheck: false,
      page: 1,
      payTypes: [],
      publisherType: null,
      rows: 5,
      tradeType: "BUY"
    });
    
    const binanceP2P = binanceRes.data.data[0].adv.price;

    return {
      dolar: parseFloat(bcvDolar),
      euro: parseFloat(bcvEuro),
      binance: parseFloat(binanceP2P),
      updatedAt: new Date().toLocaleTimeString()
    };
  } catch (error) {
    console.error("Error obteniendo tasas:", error);
    return null;
  }
}