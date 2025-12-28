import express from 'express';
import QRCode from 'qrcode';

const router = express.Router();

router.get('/qr', async (req, res) => {
  try {
    const qr = req.whatsapp.getQR();
    
    if (!qr) {
      return res.json({
        success: false,
        message: 'No QR code available. Already connected or waiting for connection.'
      });
    }

    const qrImage = await QRCode.toDataURL(qr);
    
    res.json({
      success: true,
      qr: qrImage,
      qrString: qr
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/pairing-code', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        error: 'Phone number is required (E.164 format without + sign)'
      });
    }

    const code = await req.whatsapp.requestPairingCode(phoneNumber);
    
    res.json({
      success: true,
      pairingCode: code
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/status', (req, res) => {
  const isConnected = req.whatsapp.getConnectionStatus();
  
  res.json({
    success: true,
    connected: isConnected,
    status: isConnected ? 'connected' : 'disconnected'
  });
});

router.post('/logout', async (req, res) => {
  try {
    await req.whatsapp.logout();
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
