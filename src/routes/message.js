import express from 'express';

const router = express.Router();

router.post('/send-text', async (req, res) => {
  try {
    const { jid, text } = req.body;
    
    if (!jid || !text) {
      return res.status(400).json({
        success: false,
        error: 'jid and text are required'
      });
    }

    const result = await req.whatsapp.sendTextMessage(jid, text);
    
    res.json({
      success: true,
      message: 'Message sent',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/send-image', async (req, res) => {
  try {
    const { jid, imageUrl, caption } = req.body;
    
    if (!jid || !imageUrl) {
      return res.status(400).json({
        success: false,
        error: 'jid and imageUrl are required'
      });
    }

    const response = await fetch(imageUrl);
    const imageBuffer = Buffer.from(await response.arrayBuffer());

    const result = await req.whatsapp.sendImageMessage(jid, imageBuffer, caption);
    
    res.json({
      success: true,
      message: 'Image sent',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/send-video', async (req, res) => {
  try {
    const { jid, videoUrl, caption } = req.body;
    
    if (!jid || !videoUrl) {
      return res.status(400).json({
        success: false,
        error: 'jid and videoUrl are required'
      });
    }

    const response = await fetch(videoUrl);
    const videoBuffer = Buffer.from(await response.arrayBuffer());

    const result = await req.whatsapp.sendVideoMessage(jid, videoBuffer, caption);
    
    res.json({
      success: true,
      message: 'Video sent',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/send-audio', async (req, res) => {
  try {
    const { jid, audioUrl } = req.body;
    
    if (!jid || !audioUrl) {
      return res.status(400).json({
        success: false,
        error: 'jid and audioUrl are required'
      });
    }

    const response = await fetch(audioUrl);
    const audioBuffer = Buffer.from(await response.arrayBuffer());

    const result = await req.whatsapp.sendAudioMessage(jid, audioBuffer);
    
    res.json({
      success: true,
      message: 'Audio sent',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/send-document', async (req, res) => {
  try {
    const { jid, documentUrl, mimetype, fileName } = req.body;
    
    if (!jid || !documentUrl || !mimetype || !fileName) {
      return res.status(400).json({
        success: false,
        error: 'jid, documentUrl, mimetype, and fileName are required'
      });
    }

    const response = await fetch(documentUrl);
    const documentBuffer = Buffer.from(await response.arrayBuffer());

    const result = await req.whatsapp.sendDocumentMessage(jid, documentBuffer, mimetype, fileName);
    
    res.json({
      success: true,
      message: 'Document sent',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/delete', async (req, res) => {
  try {
    const { jid, messageKey } = req.body;
    
    if (!jid || !messageKey) {
      return res.status(400).json({
        success: false,
        error: 'jid and messageKey are required'
      });
    }

    const result = await req.whatsapp.deleteMessage(jid, messageKey);
    
    res.json({
      success: true,
      message: 'Message deleted',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/edit', async (req, res) => {
  try {
    const { jid, messageKey, newText } = req.body;
    
    if (!jid || !messageKey || !newText) {
      return res.status(400).json({
        success: false,
        error: 'jid, messageKey, and newText are required'
      });
    }

    const result = await req.whatsapp.editMessage(jid, messageKey, newText);
    
    res.json({
      success: true,
      message: 'Message edited',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/react', async (req, res) => {
  try {
    const { jid, messageKey, emoji } = req.body;
    
    if (!jid || !messageKey || !emoji) {
      return res.status(400).json({
        success: false,
        error: 'jid, messageKey, and emoji are required'
      });
    }

    const result = await req.whatsapp.sendReaction(jid, messageKey, emoji);
    
    res.json({
      success: true,
      message: 'Reaction sent',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
