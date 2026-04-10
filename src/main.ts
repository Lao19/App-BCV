import { app, BrowserWindow, ipcMain, Tray, screen, nativeImage } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'node:https';

// Manejo de instalación/desinstalación en Windows
if (started) {
  app.quit();
}

// Variables globales para evitar el recolector de basura
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

// --- OPTIMIZACIÓN PARA ENTORNOS CORPORATIVOS ---
app.disableHardwareAcceleration();

// --- LÓGICA DEL SCRAPER ---
async function fetchRates() {
  try {
    // 1. Scraping BCV (Ignorando certificados locales con error)
    const { data: bcvHtml } = await axios.get('https://www.bcv.org.ve/', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      httpsAgent: new https.Agent({ rejectUnauthorized: false })
    });
    const $ = cheerio.load(bcvHtml);
    const bcvDolar = $('#dolar strong').text().trim().replace(',', '.');
    const bcvEuro = $('#euro strong').text().trim().replace(',', '.');

    // 2. API Binance P2P
    const binanceRes = await axios.post('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', {
      asset: "USDT", 
      fiat: "VES", 
      merchantCheck: false, 
      page: 1, 
      rows: 5, 
      tradeType: "BUY"
    });
    const binanceP2P = binanceRes.data.data[0].adv.price;

    return {
      dolar: parseFloat(bcvDolar),
      euro: parseFloat(bcvEuro),
      binance: parseFloat(binanceP2P),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  } catch (e) {
    console.error("Error en scraper:", e);
    return { error: "Error al conectar con las tasas" };
  }
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 350,
    height: 480,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  // --- CONFIGURACIÓN DEL TRAY (RUTA UNIVERSAL) ---
  const getIconPath = () => {
    // Si la app está empaquetada, busca en la carpeta de recursos de instalación
    if (app.isPackaged) {
      return path.join(process.resourcesPath, 'icon.png');
    }
    // En desarrollo (VS Code), busca en tu carpeta de assets
    return path.join(__dirname, '../../resources/icon.png');
  };

  const trayIcon = nativeImage.createFromPath(getIconPath());
  
  tray = new Tray(trayIcon);
  tray.setToolTip('Tasa del Día - Tornillos el Capitán');

  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
    } else {
      const cursor = screen.getCursorScreenPoint();
      mainWindow?.setPosition(cursor.x - 175, cursor.y - 500); 
      mainWindow?.show();
    }
  });

  mainWindow.on('blur', () => {
    // Solo se oculta si NO está pineada (Always on Top)
    if (mainWindow && !mainWindow.isAlwaysOnTop()) {
      mainWindow.hide();
    }
  });
};

// --- EVENTOS DE LA APP ---

app.on('ready', () => {
  createWindow();

  // Configuración de auto-inicio en Windows
  if (app.isPackaged) {
    app.setLoginItemSettings({
      openAtLogin: true,
      path: app.getPath('exe'),
    });
  }

  // Canales de comunicación con el Frontend
  ipcMain.handle('get-rates', async () => {
    return await fetchRates();
  });

  ipcMain.on('window-minimize', () => {
    mainWindow?.hide();
  });

  ipcMain.on('window-close', () => {
    mainWindow?.hide();
  });

  ipcMain.on('window-set-top', (event, isAlwaysOnTop) => {
    mainWindow?.setAlwaysOnTop(isAlwaysOnTop);
  });
});


app.on('window-all-closed', () => {

  if (process.platform !== 'darwin') {

    app.quit(); 

  }

});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});