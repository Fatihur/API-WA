BAILEYS DOCUMENTATION \- COMPLETE GUIDE

**Table of Contents1. INTRODUCTION**

Baileys is a WhatsApp Web API automation TypeScript library (Node supported, web/extension support planned). This project doesn't control WhatsApp using an automated browser, but instead uses WhatsApp Web's WebSocket-based protocol to interact with WhatsApp servers.

*NOTE: If you don't use TypeScript or JavaScript, it is recommended to learn them before using this library.*

Baileys does not use the WhatsApp Business API (WABA). Rather it connects to a personal or a business (mobile app) account using the Linked Devices feature.

IMPORTANT: This project is in no way affiliated with or endorsed by WhatsApp. Use at your own discretion. Do not spam people with this. We discourage any stalkerware, bulk or automated messaging usage.

**Installation**

Adding Baileys to your project is as simple as:  
npm install baileys

As of now, Baileys requires Node 17+ to function. It is planned to abstract the project away from Node in a future release.

Since NPM/Yarn releases are on a semi-monthly basis, you can use the GitHub branch directly.

**Synopsis**

The main export of the Baileys library (and the default one) is the makeWASocket function.

This export returns an object full of socket-related functions. You can use these to interact with WhatsApp.

The socket is also an extension of an EventEmitter. You can listen to the events it emits to collect and store data. Baileys is asynchronous and event-based.

The socket authenticates with WhatsApp Web using the Auth state that you provide in the config. For this guide, we'll be using the useMultiFileAuthState to create this auth state.

**2\. MIGRATE TO V7.X.X**

Baileys 7.0.0 has multiple breaking changes that need to be addressed.

**LIDs (Local Identifier)**

WhatsApp finalized its LID (Local Identifier) update. This LID system assures the anonymity of users on large groups, allowing the WhatsApp client to show a simple (+43.......21) to hide the phone number.

This LID is unique to each user, like how a JID is. It is NOT unique per group. You can message anyone using either their LID or their PN (phone number).

By default now, all new Signal sessions are in the LID format. Old sessions will be migrated.

WhatsApp allows us to get the LID from a PN using the protocol (onWhatsApp() / USyncProtocol), but not the opposite.

IMPORTANT: IF YOU HAVE LIDs, THAT DOESN'T MEAN IT IS THE END OF THE WORLD. THE GOAL OF YOUR PROGRAM SHOULDN'T BE TO RESTORE THE PN JID ANYMORE, MIGRATE TO LIDs. PNs are WAY LESS RELIABLE.

**Acks (Acknowledgments)**

We no longer send ACKs on successful message delivery. WhatsApp seems to be banning users for this.

**ESM (ECMAScript Modules)**

Baileys 6.8.0 ditches CommonJS for the sake of ESM. We use multiple ESM packages, and have had to resort to extreme solutions to get them to work with CommonJS.

One of the only solutions are:  
1\. Convert your project to ESM (recommended): This involves changing your type in package.json to 'module' and replacing require() calls with import calls.  
2\. Import Baileys from within CommonJS: This isn't recommended, but you can do this by using an 'await import()' call.

**3\. SOCKET CONFIGURATION**

The first step into getting anywhere with Baileys is configuring the socket.

Baileys is very open by default and allows you to configure various options. All configuration is passed through the makeWASocket function.

Required Properties:  
\- auth: You should always implement your own auth state  
\- logger: Baileys uses the pino library to log by default  
\- getMessage: This function is needed for resending missing messages or decrypting poll votes

**logger**  
Baileys uses the pino library to log by default. You can stream the logs into a file or consume them as a realtime data stream.

**auth**  
You should always implement your own auth state. Whether you decide a SQL, no-SQL or Redis auth state fits you best, that depends on your needs.

**getMessage**  
This function is important and is needed for resending missing messages or decrypting poll votes. This should be implemented by making a call to your database or wherever the message is stored, using the message key as an index.

**browser**  
The only consideration is when logging in using pairing code. In that case you should only set a valid/logical browser config, otherwise the pair will fail. Once you are fully paired, you can switch the browser config back to normal.

**version**  
It is recommended to leave the version settings to their default options. It is NOT recommended to set the latest version on your socket every time you connect, as you may face incompatibility.

**syncFullHistory**  
Baileys emulates a web browser by default. If you want to emulate a desktop to get full chat history events, use the syncFullHistory option.

**markOnlineOnConnect**  
By default, Baileys sets your presence as online on connect. This will stop sending notifications to your phone. To counter this, you can set the markOnlineOnConnect option to false.

**cachedGroupMetadata**  
When sending messages to a group, the sendMessage function will try to get the group participant list. This causes a ratelimit and potential bans. To counter this, you should provide the socket with a cachedGroupMetadata cache.

**4\. CONNECTING**

After configuring the socket, comes connecting to WhatsApp servers.

There are 2 methods to pair your device:  
1\. QR code pairing method  
2\. Phone number/pairing code method

After creating the socket, it will automatically connect and then start sending events.

The main event to be concerned with is the 'connection.update' event. When listening onto this event, you receive various connection states and a QR string.

**Auth State**

In order to reconnect successfully, you must pass a way for Baileys to persist credentials and encryption keys.

WARNING: DO NOT USE the useMultiFileAuthState IN PRODUCTION. This function consumes a lot of IO. Only use its implementation as a guide.

After obtaining the relevant creds from WhatsApp, Baileys will drop the 'creds.update' event to make sure you save them.

**Pairing Code Login**

When you want to request a pairing code, you should wait at least until the connecting/QR event. The phone number MUST be in E.164 format without a plus sign.

**5\. HISTORY SYNC**

After connecting successfully, the socket will try to download and process old chats, contacts and messages.

This data is delivered to you via the 'messaging-history.set' event. You should store this data in your database and use it however you want. However, you should keep a record of messages so you can provide those messages to the 'getMessage' function in the socket config.

**Disabling History Sync**  
You can choose to disable or receive no history sync messages by setting the 'shouldSyncHistoryMessage' option to () \=\> false.

**On-Demand History Sync**  
It is possible to ask the main device for history data beyond the initial sync. This is done using the 'sock.fetchMessageHistory' function.

**6\. RECEIVING UPDATES**

After getting the initial history messages, let's get real-time messages and updates.

**Message Events:**  
\- messages.upsert: Provides messages that you get either on offline sync or in real time (notify or append type)  
\- messages.update: When message got edited, deleted or something else happened  
\- messages.delete: Event to declare the deletion of messages  
\- messages.reaction: When a reaction was added or removed to a message  
\- message-receipt.update: Updates on who received/viewed/played messages

**Chat Events:**  
\- chats.upsert: Triggered when a new chat is opened  
\- chats.update: Triggered on every message to change unread count  
\- chats.delete: Triggered when chat is deleted  
\- blocklist.set & blocklist.update: Self-explanatory  
\- call: Universal event for call data

**Contact Events:**  
\- contacts.upsert: Upon addition of new contact  
\- contacts.update: Upon change of saved contact details

**Group Events:**  
\- groups.upsert: When you are joined in a new group  
\- groups.update: When metadata about the group changes  
\- group-participants.update: When participants of group change or their ranks change

**7\. HANDLING MESSAGES**

Messages from history sync or messages.upsert events come in the form of proto.IWebMessageInfo. The message data is in the format proto.IMessage. You can send messages in this format using the sock.relayMessage function.

**8\. SENDING MESSAGES**

One of the core features of any messaging experience is sending messages.

Message Types:  
\- Text Messages  
\- Media Messages  
\- contextInfo, linkPreview, other formats  
\- Forwarding Messages  
\- Deleting messages  
\- Editing Messages  
\- Reaction Messages  
\- Disappearing mode (ephemeralExpiration)

**9\. GROUP MANAGEMENT**

WhatsApp group support is pivotal for many users of this library.

**Group Creation/Join**  
To create a group, use the socket.createGroup() function.

**Participant Modifications**  
Includes participant join requests and management.

**Metadata Query & Modification**  
Includes metadata obtained by group invite code and other group operations.

**10\. PRIVACY**

Baileys has some missing privacy settings as of the writing. The currently exposed methods are:

**Blocklist**  
\- fetchBlocklist(): Fetch list of people you're blocking  
\- updateBlockStatus(jid, 'block'/'unblock'): Block or unblock a user

**Privacy Settings**  
\- fetchPrivacySettings(force): Get all privacy settings  
\- updateLastSeenPrivacy(setting): 'all', 'contacts', 'contacts\_blacklist', 'none'  
\- updateProfilePicturePrivacy(setting): Same options  
\- updateStatusPrivacy(setting): Same options  
\- updateGroupsAddPrivacy(setting): Same options  
\- updateOnlinePrivacy(setting): 'all' or 'match\_last\_seen'  
\- updateReadReceiptsPrivacy(setting): 'all' or 'none'

**11\. APP STATE UPDATES**

WA uses encrypted form of communication to send chat/app updates:

**Available Updates:**  
\- Archive: To archive a chat  
\- Mute/Unmute: Mute or unmute chats  
\- Mark chat read/unread: Mark chats as read or unread  
\- Disappearing mode: Enable/disable disappearing messages  
\- Block person: Block a person in the app

**12\. BUSINESS FEATURES**

Business only features are mostly implemented in Baileys, with the only thing missing being the modification of business profile data.

**Business Profile Information**  
Implemented for fetching business profile data.

**Products and Orders**  
Support for managing products and orders on WhatsApp Business.

**13\. HANDLING BROADCAST LISTS/STATUS**

(Page content is incomplete in documentation)

**14\. FAQ CENTER**

Frequently asked questions are posted here and shortlinked.

**IMPORTANT NOTES**

1\. Authentication: Always implement your own auth state. Never use useMultiFileAuthState in production.

2\. Database Storage: Store messages, chats, and contacts in your database for better performance and reliability.

3\. Rate Limiting: Use cachedGroupMetadata to avoid WhatsApp rate limits when sending group messages.

4\. Message Handling: Always handle messages properly by checking their type (text, media, etc.)

5\. Error Handling: Implement proper error handling for connection issues and message delivery.

6\. Version Compatibility: Keep your Baileys version compatible with WhatsApp Web's protocol.

7\. Phone Number Format: Use E.164 format for phone numbers (without \+ sign) when needed.

8\. Ethical Use: Do not spam, create stalkerware, or use for unauthorized automated messaging.

**GITHUB AND RESOURCES**

Official GitHub: https://github.com/WhiskeySockets/Baileys  
Discord Community: https://whiskey.so/discord  
API Reference: https://baileys.wiki/docs/api

\---  
Document Generated: Summary of Baileys Documentation  
Last Updated: 2025

**CODE EXAMPLES**

**1\. Basic Socket Configuration**

import makeWASocket from 'baileys'  
import P from 'pino'

const sock \= makeWASocket({  
  auth: any, // auth state of your choosing  
  logger: P() // you can configure this as much as you want,   
             // even including streaming the logs to a ReadableStream   
             // for upload or saving to a file  
})

**2\. Cached Group Metadata**

const groupCache \= new NodeCache({ /\* ... \*/ })  
const sock \= makeWASocket({  
  cachedGroupMetadata: async (jid) \=\> groupCache.get(jid)  
})

**3\. Desktop Full History Sync**

browser: Browsers.macOS("Desktop") // can be Windows/Ubuntu instead of macOS

**4\. QR Code Connection**

import QRCode from 'qrcode'

sock.ev.on('connection.update', async (update) \=\> {  
  const { connection, lastDisconnect, qr } \= update  
  // on a qr event, the connection and lastDisconnect fields will be empty  
  // In prod, send this string to your frontend then generate the QR there  
  if (qr) {  
    // as an example, this prints the qr code to the terminal  
    console.log(await QRCode.toString(qr, { type: 'terminal' }))  
  }  
})

**5\. Handle Disconnect and Reconnect**

import { DisconnectReason } from 'baileys'

sock.ev.on('connection.update', (update) \=\> {  
  const { connection, lastDisconnect } \= update  
  if (  
    connection \=== 'close' &&  
    (lastDisconnect?.error as Boom)?.output?.statusCode \=== DisconnectReason.restartRequired  
  ) {  
    // create a new socket, this socket is now useless  
  }  
})

**6\. Auth State Management (useMultiFileAuthState)**

// WARNING: DO NOT USE IN PRODUCTION\!  
const { state, saveCreds } \= await useMultiFileAuthState('auth\_info\_baileys')

// will use the given state to connect  
// so if valid credentials are available \-- it'll connect without QR  
const sock \= makeWASocket({ auth: state })

// this will be called as soon as the credentials are updated  
sock.ev.on('creds.update', saveCreds)

**7\. Pairing Code Login**

sock.ev.on('connection.update', async (update) \=\> {  
  const { connection, lastDisconnect, qr } \= update  
  if (connection \== 'connecting' || \!\!qr) {  
    // your choice  
    const code \= await sock.requestPairingCode(phoneNumber)  
    // send the pairing code somewhere  
  }  
})

**8\. History Sync Handler**

sock.ev.on('messaging-history.set', ({ chats: newChats, contacts: newContacts, messages: newMessages, syncType }) \=\> {  
  // handle the chats, contacts and messages  
  // You should store this data in your database and use it however you want.  
})

**9\. Receive Messages**

sock.ev.on('messages.upsert', ({ type, messages }) \=\> {  
  if (type \== 'notify') {  
    // new messages  
    for (const message of messages) {  
      // messages is an array, do not just handle the first message  
      console.log(message)  
    }  
  } else {  
    // old already seen / handled messages  
    // handle them however you want to  
  }  
})

**10\. Privacy \- Blocklist**

// Fetch blocklist  
const response \= await sock.fetchBlocklist()

// Block a user  
await sock.updateBlockStatus(jid, 'block') // Block user

// Unblock a user  
await sock.updateBlockStatus(jid, 'unblock') // Unblock user

**11\. Privacy Settings**

// Fetch privacy settings (boolean option represents a force get)  
const privacySettings \= await sock.fetchPrivacySettings(true)

// Update online privacy  
await sock.updateOnlinePrivacy('match\_last\_seen')

// Update last seen privacy  
await sock.updateLastSeenPrivacy('contacts')

// Update read receipts privacy  
await sock.updateReadReceiptsPrivacy('none')

// Options: 'all', 'contacts', 'contacts\_blacklist', 'none'

**12\. Chat Events**

// Listen to new chats  
sock.ev.on('chats.upsert', (chats) \=\> {  
  console.log('new chats', chats)  
})

// Listen to chat updates  
sock.ev.on('chats.update', (updates) \=\> {  
  console.log('chat updates', updates)  
})

// Listen to chat deletion  
sock.ev.on('chats.delete', (chats) \=\> {  
  console.log('chats deleted', chats)  
})

**13\. Contact Events**

// Listen to new contacts  
sock.ev.on('contacts.upsert', (contacts) \=\> {  
  console.log('new contacts', contacts)  
})

// Listen to contact updates  
sock.ev.on('contacts.update', (updates) \=\> {  
  console.log('contact updates', updates)  
})

**14\. Group Events**

// Listen to new groups  
sock.ev.on('groups.upsert', (groups) \=\> {  
  console.log('new groups', groups)  
})

// Listen to group updates  
sock.ev.on('groups.update', (updates) \=\> {  
  console.log('group updates', updates)  
})

// Listen to group participant updates  
sock.ev.on('group-participants.update', ({ id, participants, action }) \=\> {  
  console.log(\`${action} participants in group ${id}\`)  
})

**15\. Create Group**

const groupName \= 'My Group'  
const participants \= \['62812345678@s.whatsapp.net', '62887654321@s.whatsapp.net'\]  
const groupInfo \= await sock.groupCreate(groupName, participants)  
console.log('created group with id:', groupInfo.gid)

