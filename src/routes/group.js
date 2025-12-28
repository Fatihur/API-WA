import express from 'express';

const router = express.Router();

router.post('/create', async (req, res) => {
  try {
    const { name, participants } = req.body;
    
    if (!name || !participants || !Array.isArray(participants)) {
      return res.status(400).json({
        success: false,
        error: 'name and participants array are required'
      });
    }

    const result = await req.whatsapp.createGroup(name, participants);
    
    res.json({
      success: true,
      message: 'Group created',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/add-participants', async (req, res) => {
  try {
    const { groupJid, participants } = req.body;
    
    if (!groupJid || !participants || !Array.isArray(participants)) {
      return res.status(400).json({
        success: false,
        error: 'groupJid and participants array are required'
      });
    }

    const result = await req.whatsapp.addParticipants(groupJid, participants);
    
    res.json({
      success: true,
      message: 'Participants added',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/remove-participants', async (req, res) => {
  try {
    const { groupJid, participants } = req.body;
    
    if (!groupJid || !participants || !Array.isArray(participants)) {
      return res.status(400).json({
        success: false,
        error: 'groupJid and participants array are required'
      });
    }

    const result = await req.whatsapp.removeParticipants(groupJid, participants);
    
    res.json({
      success: true,
      message: 'Participants removed',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/promote', async (req, res) => {
  try {
    const { groupJid, participants } = req.body;
    
    if (!groupJid || !participants || !Array.isArray(participants)) {
      return res.status(400).json({
        success: false,
        error: 'groupJid and participants array are required'
      });
    }

    const result = await req.whatsapp.promoteParticipants(groupJid, participants);
    
    res.json({
      success: true,
      message: 'Participants promoted to admin',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/demote', async (req, res) => {
  try {
    const { groupJid, participants } = req.body;
    
    if (!groupJid || !participants || !Array.isArray(participants)) {
      return res.status(400).json({
        success: false,
        error: 'groupJid and participants array are required'
      });
    }

    const result = await req.whatsapp.demoteParticipants(groupJid, participants);
    
    res.json({
      success: true,
      message: 'Participants demoted from admin',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/leave', async (req, res) => {
  try {
    const { groupJid } = req.body;
    
    if (!groupJid) {
      return res.status(400).json({
        success: false,
        error: 'groupJid is required'
      });
    }

    const result = await req.whatsapp.leaveGroup(groupJid);
    
    res.json({
      success: true,
      message: 'Left group',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/update-subject', async (req, res) => {
  try {
    const { groupJid, subject } = req.body;
    
    if (!groupJid || !subject) {
      return res.status(400).json({
        success: false,
        error: 'groupJid and subject are required'
      });
    }

    const result = await req.whatsapp.updateGroupSubject(groupJid, subject);
    
    res.json({
      success: true,
      message: 'Group subject updated',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/update-description', async (req, res) => {
  try {
    const { groupJid, description } = req.body;
    
    if (!groupJid || !description) {
      return res.status(400).json({
        success: false,
        error: 'groupJid and description are required'
      });
    }

    const result = await req.whatsapp.updateGroupDescription(groupJid, description);
    
    res.json({
      success: true,
      message: 'Group description updated',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/metadata/:groupJid', async (req, res) => {
  try {
    const { groupJid } = req.params;
    
    if (!groupJid) {
      return res.status(400).json({
        success: false,
        error: 'groupJid is required'
      });
    }

    const result = await req.whatsapp.getGroupMetadata(groupJid);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/block', async (req, res) => {
  try {
    const { jid } = req.body;
    
    if (!jid) {
      return res.status(400).json({
        success: false,
        error: 'jid is required'
      });
    }

    const result = await req.whatsapp.blockUser(jid);
    
    res.json({
      success: true,
      message: 'User blocked',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/unblock', async (req, res) => {
  try {
    const { jid } = req.body;
    
    if (!jid) {
      return res.status(400).json({
        success: false,
        error: 'jid is required'
      });
    }

    const result = await req.whatsapp.unblockUser(jid);
    
    res.json({
      success: true,
      message: 'User unblocked',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/blocklist', async (req, res) => {
  try {
    const result = await req.whatsapp.getBlocklist();
    
    res.json({
      success: true,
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
