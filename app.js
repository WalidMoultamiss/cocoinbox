// server.js
require('dotenv').config();
const express = require('express');
const imaps = require('imap-simple');
const { simpleParser } = require('mailparser');
// cors
require('cors');



const app = express();
app.use(express.static('public'));
app.use(require('cors')());

const imapConfig = {
  imap: {
    user: process.env.MAIL_USER, // ex: cocoinbox@temmail.me
    password: process.env.MAIL_PASS,
    host: process.env.MAIL_HOST, // ex: s1234.lon1.mysecurecloudhost.com
    port: parseInt(process.env.MAIL_PORT || '993', 10),
    tls: process.env.MAIL_TLS !== 'false',
    authTimeout: 3000,
  },
};

app.get('/api/get-all', async (req, res) => {
  try {
    const connection = await imaps.connect(imapConfig);
    await connection.openBox('INBOX');

    const searchCriteria = ['ALL'];
    const fetchOptions = {
      bodies: ['HEADER.FIELDS (FROM TO SUBJECT DATE)', 'TEXT'],
      struct: true,
    };

    const results = await connection.search(searchCriteria, fetchOptions);

    const messages = await Promise.all(
      results.map(async (item) => {
        const all = item.parts.find((part) => part.which === 'TEXT') || { body: '' };
        const parsed = await simpleParser(all.body || '');
        console.log(all);

        return {
          uid: item.attributes && item.attributes.uid,
          subject: parsed.subject || '',
          from: parsed.from ? parsed.from.text : '',
          to: parsed.to ? parsed.to.text : '',
          date: parsed.date,
          text: parsed.text,
          html: parsed.html,
          attachments: (parsed.attachments || []).map((a) => ({
            filename: a.filename,
            size: a.size,
            contentType: a.contentType,
          })),
        };
      })
    );

    await connection.end();

    res.json({ ok: true, count: messages.length, messages : messages.reverse() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

/*
Create a .env file in the same folder with the following:

MAIL_USER=cocoinbox@temmail.me
MAIL_PASS=YOUR_PASSWORD
MAIL_HOST=s1234.lon1.mysecurecloudhost.com
MAIL_PORT=993
MAIL_TLS=true
PORT=3000

Then run:
  npm install express imap-simple mailparser dotenv
  node server.js

Visit http://localhost:3000/api/get-all to get all emails in JSON format.
*/
