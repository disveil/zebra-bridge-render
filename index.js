const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// --- CONFIGURATION ---
// In Render Dashboard, you will set these as Environment Variables
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN; 
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID; 
const API_VERSION = "v17.0";

app.get('/', (req, res) => {
  res.send('Zebra Bridge is Running! 🦓');
});

app.post('/send-notification', async (req, res) => {
  const data = req.body;
  const receiver = data.ReceiverNumber;
  const messageBody = data.Message;
  const imageUrl = data.Attachment;

  console.log(`Sending to ${receiver}...`);

  try {
    let payload;
    if (imageUrl && imageUrl !== "NO_ATTACHMENT") {
      payload = {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: receiver,
        type: "image",
        image: { link: imageUrl, caption: `📦 *ScanEdge Alert*\n\n${messageBody}` }
      };
    } else {
      payload = {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: receiver,
        type: "text",
        text: { body: `📦 *ScanEdge Alert*\n\n${messageBody}` }
      };
    }

    await axios.post(
      `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`,
      payload,
      { headers: { "Authorization": `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" } }
    );

    res.status(200).send({ success: true });

  } catch (error) {
    console.error("Error:", error.response ? error.response.data : error.message);
    res.status(500).send({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));