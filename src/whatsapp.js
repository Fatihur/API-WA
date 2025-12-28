import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from 'baileys';
import P from 'pino';
import NodeCache from 'node-cache';

class WhatsAppClient {
  constructor() {
    this.sock = null;
    this.qr = null;
    this.isConnected = false;
    this.groupCache = new NodeCache({ stdTTL: 300 });
    this.messageStore = new Map();
  }

  async initialize() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const { version } = await fetchLatestBaileysVersion();

    this.sock = makeWASocket({
      auth: state,
      version,
      logger: P({ level: 'silent' }),
      printQRInTerminal: false,
      browser: ['WhatsApp API', 'Chrome', '1.0.0'],
      markOnlineOnConnect: false,
      cachedGroupMetadata: async (jid) => this.groupCache.get(jid),
      getMessage: async (key) => {
        const msg = this.messageStore.get(key.id);
        return msg?.message || undefined;
      }
    });

    this.sock.ev.on('creds.update', saveCreds);

    this.sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.qr = qr;
        console.log('QR Code generated');
      }

      if (connection === 'open') {
        this.isConnected = true;
        this.qr = null;
        console.log('WhatsApp connected successfully');
      }

      if (connection === 'close') {
        this.isConnected = false;
        const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
        
        if (shouldReconnect) {
          console.log('Connection closed, reconnecting...');
          await this.initialize();
        } else {
          console.log('Connection closed, logged out');
        }
      }
    });

    this.sock.ev.on('messages.upsert', ({ type, messages }) => {
      if (type === 'notify') {
        for (const msg of messages) {
          this.messageStore.set(msg.key.id, msg);
          console.log('New message:', msg.key.remoteJid, msg.message);
        }
      }
    });

    this.sock.ev.on('messaging-history.set', ({ chats, contacts, messages }) => {
      console.log(`Received ${messages.length} messages, ${chats.length} chats, ${contacts.length} contacts`);
      messages.forEach(msg => {
        this.messageStore.set(msg.key.id, msg);
      });
    });

    this.sock.ev.on('groups.upsert', (groups) => {
      groups.forEach(group => {
        this.groupCache.set(group.id, group);
      });
    });
  }

  getQR() {
    return this.qr;
  }

  getConnectionStatus() {
    return this.isConnected;
  }

  async sendTextMessage(jid, text) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.sendMessage(jid, { text });
  }

  async sendMediaMessage(jid, mediaBuffer, mediaType, caption) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }

    const message = { caption };
    message[mediaType] = mediaBuffer;

    return await this.sock.sendMessage(jid, message);
  }

  async sendImageMessage(jid, imageBuffer, caption) {
    return await this.sendMediaMessage(jid, imageBuffer, 'image', caption);
  }

  async sendVideoMessage(jid, videoBuffer, caption) {
    return await this.sendMediaMessage(jid, videoBuffer, 'video', caption);
  }

  async sendAudioMessage(jid, audioBuffer) {
    return await this.sendMediaMessage(jid, audioBuffer, 'audio');
  }

  async sendDocumentMessage(jid, documentBuffer, mimetype, fileName) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }

    return await this.sock.sendMessage(jid, {
      document: documentBuffer,
      mimetype,
      fileName
    });
  }

  async deleteMessage(jid, messageKey) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.sendMessage(jid, { delete: messageKey });
  }

  async editMessage(jid, messageKey, newText) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.sendMessage(jid, {
      text: newText,
      edit: messageKey
    });
  }

  async sendReaction(jid, messageKey, emoji) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.sendMessage(jid, {
      react: {
        text: emoji,
        key: messageKey
      }
    });
  }

  async createGroup(name, participants) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupCreate(name, participants);
  }

  async addParticipants(groupJid, participants) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupParticipantsUpdate(groupJid, participants, 'add');
  }

  async removeParticipants(groupJid, participants) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupParticipantsUpdate(groupJid, participants, 'remove');
  }

  async promoteParticipants(groupJid, participants) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupParticipantsUpdate(groupJid, participants, 'promote');
  }

  async demoteParticipants(groupJid, participants) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupParticipantsUpdate(groupJid, participants, 'demote');
  }

  async leaveGroup(groupJid) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupLeave(groupJid);
  }

  async updateGroupSubject(groupJid, subject) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupUpdateSubject(groupJid, subject);
  }

  async updateGroupDescription(groupJid, description) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupUpdateDescription(groupJid, description);
  }

  async getGroupMetadata(groupJid) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.groupMetadata(groupJid);
  }

  async blockUser(jid) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.updateBlockStatus(jid, 'block');
  }

  async unblockUser(jid) {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.updateBlockStatus(jid, 'unblock');
  }

  async getBlocklist() {
    if (!this.isConnected) {
      throw new Error('WhatsApp not connected');
    }
    return await this.sock.fetchBlocklist();
  }

  async requestPairingCode(phoneNumber) {
    if (!this.sock) {
      throw new Error('Socket not initialized');
    }
    return await this.sock.requestPairingCode(phoneNumber);
  }

  async logout() {
    if (this.sock) {
      await this.sock.logout();
      this.isConnected = false;
    }
  }
}

export default WhatsAppClient;
