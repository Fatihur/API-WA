# WhatsApp API with Baileys

API WhatsApp menggunakan library Baileys untuk mengirim dan menerima pesan WhatsApp.

## Installation

```bash
npm install
```

## Running the Server

```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## Postman Collection

Import file berikut ke Postman untuk mudah testing API:

1. **Collection**: `WhatsApp-API.postman_collection.json`
2. **Environment**: `WhatsApp-API.postman_environment.json`

### Cara Import:
1. Buka Postman
2. Klik "Import" di pojok kiri atas
3. Pilih file `WhatsApp-API.postman_collection.json`
4. Import juga file `WhatsApp-API.postman_environment.json` untuk environment variables
5. Pilih environment "WhatsApp API - Local" di pojok kanan atas
6. Semua endpoint siap digunakan!

Collection mencakup:
- ✅ Authentication (QR, Pairing Code, Status, Logout)
- ✅ Messages (Text, Image, Video, Audio, Document, Delete, Edit, React)
- ✅ Groups (Create, Add/Remove Participants, Promote/Demote, Update, Metadata)
- ✅ Privacy & Blocking

## Authentication

### 1. Get QR Code
```bash
GET /api/auth/qr
```

Response:
```json
{
  "success": true,
  "qr": "data:image/png;base64,...",
  "qrString": "2@..."
}
```

Scan QR code dengan WhatsApp mobile app.

### 2. Pairing Code (Alternative)
```bash
POST /api/auth/pairing-code
Content-Type: application/json

{
  "phoneNumber": "628123456789"
}
```

Response:
```json
{
  "success": true,
  "pairingCode": "ABCD-1234"
}
```

### 3. Check Connection Status
```bash
GET /api/auth/status
```

### 4. Logout
```bash
POST /api/auth/logout
```

## Sending Messages

### Send Text Message
```bash
POST /api/messages/send-text
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "text": "Hello World!"
}
```

### Send Image
```bash
POST /api/messages/send-image
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "imageUrl": "https://example.com/image.jpg",
  "caption": "Check this out!"
}
```

### Send Video
```bash
POST /api/messages/send-video
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "videoUrl": "https://example.com/video.mp4",
  "caption": "Watch this!"
}
```

### Send Audio
```bash
POST /api/messages/send-audio
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "audioUrl": "https://example.com/audio.mp3"
}
```

### Send Document
```bash
POST /api/messages/send-document
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "documentUrl": "https://example.com/document.pdf",
  "mimetype": "application/pdf",
  "fileName": "document.pdf"
}
```

### Delete Message
```bash
POST /api/messages/delete
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "messageKey": {
    "remoteJid": "628123456789@s.whatsapp.net",
    "fromMe": true,
    "id": "MESSAGE_ID"
  }
}
```

### Edit Message
```bash
POST /api/messages/edit
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "messageKey": {
    "remoteJid": "628123456789@s.whatsapp.net",
    "fromMe": true,
    "id": "MESSAGE_ID"
  },
  "newText": "Updated message"
}
```

### React to Message
```bash
POST /api/messages/react
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net",
  "messageKey": {
    "remoteJid": "628123456789@s.whatsapp.net",
    "fromMe": false,
    "id": "MESSAGE_ID"
  },
  "emoji": "👍"
}
```

## Group Management

### Create Group
```bash
POST /api/groups/create
Content-Type: application/json

{
  "name": "My Group",
  "participants": [
    "628123456789@s.whatsapp.net",
    "628987654321@s.whatsapp.net"
  ]
}
```

### Add Participants
```bash
POST /api/groups/add-participants
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us",
  "participants": ["628123456789@s.whatsapp.net"]
}
```

### Remove Participants
```bash
POST /api/groups/remove-participants
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us",
  "participants": ["628123456789@s.whatsapp.net"]
}
```

### Promote to Admin
```bash
POST /api/groups/promote
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us",
  "participants": ["628123456789@s.whatsapp.net"]
}
```

### Demote from Admin
```bash
POST /api/groups/demote
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us",
  "participants": ["628123456789@s.whatsapp.net"]
}
```

### Leave Group
```bash
POST /api/groups/leave
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us"
}
```

### Update Group Subject
```bash
POST /api/groups/update-subject
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us",
  "subject": "New Group Name"
}
```

### Update Group Description
```bash
POST /api/groups/update-description
Content-Type: application/json

{
  "groupJid": "120363XXXX@g.us",
  "description": "New group description"
}
```

### Get Group Metadata
```bash
GET /api/groups/metadata/120363XXXX@g.us
```

### Block User
```bash
POST /api/groups/block
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net"
}
```

### Unblock User
```bash
POST /api/groups/unblock
Content-Type: application/json

{
  "jid": "628123456789@s.whatsapp.net"
}
```

### Get Blocklist
```bash
GET /api/groups/blocklist
```

## JID Format

- Individual chat: `628123456789@s.whatsapp.net`
- Group chat: `120363XXXX@g.us`
- Phone number should be in E.164 format without + sign

## Notes

- Pastikan WhatsApp sudah terkoneksi sebelum mengirim pesan
- Auth state disimpan di folder `auth_info/`
- QR Code hanya muncul saat belum terkoneksi
- Gunakan pairing code sebagai alternatif QR code
