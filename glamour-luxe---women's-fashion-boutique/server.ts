import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

// Configure default Cloudinary credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'kdfp5mp4',
  api_key: process.env.CLOUDINARY_API_KEY || '954566242498359',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'WJ2hHywb2TK227FW_ZSICLxeays',
  secure: true,
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Endpoint for Cloudinary Image Upload using official Cloudinary SDK
  app.post('/api/cloudinary/upload', async (req, res) => {
    try {
      const { image, cloudName: customCloud, apiKey: customApiKey, apiSecret: customApiSecret } = req.body;

      if (!image) {
        return res.status(400).json({ success: false, error: 'No image provided' });
      }

      // Allow dynamic credentials if supplied, otherwise use defaults
      const activeCloud = customCloud || process.env.CLOUDINARY_CLOUD_NAME || 'kdfp5mp4';
      const activeKey = customApiKey || process.env.CLOUDINARY_API_KEY || '954566242498359';
      const activeSecret = customApiSecret || process.env.CLOUDINARY_API_SECRET || 'WJ2hHywb2TK227FW_ZSICLxeays';

      cloudinary.config({
        cloud_name: activeCloud,
        api_key: activeKey,
        api_secret: activeSecret,
        secure: true,
      });

      console.log(`[Cloudinary] Starting upload to cloud: ${activeCloud}...`);

      const result = await cloudinary.uploader.upload(image, {
        folder: 'products',
        resource_type: 'auto',
      });

      console.log('[Cloudinary] Upload success! Secure URL:', result.secure_url);

      return res.json({
        success: true,
        url: result.secure_url,
        public_id: result.public_id,
      });
    } catch (err: any) {
      console.error('[Cloudinary] Upload error:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'Cloudinary upload failed',
      });
    }
  });

  // API Endpoint to Delete Image from Cloudinary
  app.post('/api/cloudinary/delete', async (req, res) => {
    try {
      const { public_id, url } = req.body;
      let targetPublicId = public_id;

      if (!targetPublicId && url && typeof url === 'string' && url.includes('cloudinary.com')) {
        // Extract public_id from Cloudinary URL
        // Example: https://res.cloudinary.com/kdfp5mp4/image/upload/v1723123/products/abc123.jpg
        const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
        if (match && match[1]) {
          targetPublicId = match[1];
        }
      }

      if (!targetPublicId) {
        return res.status(400).json({ success: false, error: 'No public_id or valid Cloudinary URL provided' });
      }

      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'kdfp5mp4',
        api_key: process.env.CLOUDINARY_API_KEY || '954566242498359',
        api_secret: process.env.CLOUDINARY_API_SECRET || 'WJ2hHywb2TK227FW_ZSICLxeays',
        secure: true,
      });

      console.log(`[Cloudinary] Deleting image public_id: ${targetPublicId}`);
      const result = await cloudinary.uploader.destroy(targetPublicId);
      console.log('[Cloudinary] Destroy result:', result);

      return res.json({ success: true, result });
    } catch (err: any) {
      console.error('[Cloudinary] Delete error:', err);
      return res.status(500).json({ success: false, error: err?.message || 'Cloudinary delete failed' });
    }
  });

  // API Endpoint to send Order to Telegram
  app.post('/api/telegram/send-order', async (req, res) => {
    try {
      const { order, config } = req.body;

      if (!order) {
        return res.status(400).json({ success: false, error: 'Order data is required' });
      }

      const botToken = config?.botToken || process.env.TELEGRAM_BOT_TOKEN || '8795154644:AAF0zvp8Sv9c3YCEdDm3G569yy4IlhFfKbc';
      const chatId = config?.chatId || process.env.TELEGRAM_CHAT_ID || '6925954635';

      if (!botToken || !chatId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Telegram Bot Token or Chat ID not configured.' 
        });
      }

      // Format clean Markdown message for Telegram
      const itemsList = order.items
        ? order.items
            .map(
              (item: any, idx: number) =>
                `  ${idx + 1}. *${item.product.name}*\n     • Size: \`${item.selectedSize}\` | Qty: \`${item.quantity}\` pcs | Price: ৳${item.product.price * item.quantity}`
            )
            .join('\n')
        : 'No item details';

      const paymentInfo =
        order.paymentMethod === 'bkash' || order.paymentMethod === 'nagad'
          ? `• *Payment Method:* ${order.paymentMethod.toUpperCase()}\n• *Sender Mobile:* \`${order.senderPhone || 'N/A'}\` \n• *TrxID:* \`${order.trxId || 'N/A'}\``
          : `• *Payment Method:* Cash on Delivery (COD)`;

      const telegramMessage = `🛍️ *NEW ORDER CONFIRMED!* 🛍️

🆔 *Order ID:* \`#${order.id}\`
📅 *Date:* ${order.timestamp}

👤 *CUSTOMER INFORMATION:*
• *Name:* ${order.customerName || 'N/A'}
• *Mobile:* \`${order.customerPhone || 'N/A'}\`
${order.customerAltPhone ? `• *Alt Mobile:* \`${order.customerAltPhone}\`\n` : ''}
📍 *DELIVERY ADDRESS:*
• *District:* ${order.district || 'N/A'}
• *Thana:* ${order.thana || 'N/A'}
• *Full Address:* ${order.address || 'N/A'}

📦 *ORDERED ITEMS:*
${itemsList}

💳 *BILLING DETAILS:*
${paymentInfo}
• *Subtotal:* ৳${order.subtotal?.toLocaleString('en-BD') || 0}
• *Delivery Charge:* ৳${order.deliveryCharge || 0}
${order.discount ? `• *Discount Applied:* -৳${order.discount}\n` : ''}
💰 *TOTAL PAYABLE:* *৳${order.totalPrice?.toLocaleString('en-BD') || 0}*

✨ *Queen's Wardrobe Automated Bot*`;

      const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
      const response = await fetch(telegramUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: telegramMessage,
          parse_mode: 'Markdown',
        }),
      });

      const data = await response.json();

      if (!data.ok) {
        console.error('Telegram API error:', data);
        return res.status(500).json({ 
          success: false, 
          error: data.description || 'Failed to send message via Telegram API' 
        });
      }

      return res.json({ 
        success: true, 
        message: 'Order successfully sent to Telegram!' 
      });
    } catch (error: any) {
      console.error('Error in /api/telegram/send-order:', error);
      return res.status(500).json({ 
        success: false, 
        error: error.message || 'Internal Server Error' 
      });
    }
  });

  // API Endpoint to Test Telegram Connection
  app.post('/api/telegram/test', async (req, res) => {
    try {
      const { botToken, chatId } = req.body;

      const token = botToken || process.env.TELEGRAM_BOT_TOKEN || '8795154644:AAF0zvp8Sv9c3YCEdDm3G569yy4IlhFfKbc';
      const chat = chatId || process.env.TELEGRAM_CHAT_ID || '6925954635';

      if (!token || !chat) {
        return res.status(400).json({ 
          success: false, 
          error: 'Please enter Bot Token and Chat ID.' 
        });
      }

      const testMsg = `🎉 *QUEEN'S WARDROBE TELEGRAM BOT TEST* 🎉\n\n✅ Connection Successful!\nOrders will now be sent automatically to this Telegram chat when customers place an order on your website.`;

      const telegramUrl = `https://api.telegram.org/bot${token}/sendMessage`;
      const response = await fetch(telegramUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chat,
          text: testMsg,
          parse_mode: 'Markdown',
        }),
      });

      const data = await response.json();
      if (!data.ok) {
        return res.status(400).json({ success: false, error: data.description });
      }

      return res.json({ success: true, message: 'Test SMS sent to Telegram!' });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // API Endpoint to send Customer Complaint / Message to Telegram
  app.post('/api/telegram/send-complaint', async (req, res) => {
    try {
      const { complaint, chatId, botToken: customBotToken } = req.body;

      if (!complaint || !complaint.customerName || !complaint.mobileNumber || !complaint.issueDescription) {
        return res.status(400).json({
          success: false,
          error: 'Customer name, mobile number, and complaint details are required.',
        });
      }

      const token = customBotToken || process.env.TELEGRAM_COMPLAINT_BOT_TOKEN || '8682018341:AAEYM9gsJ2Z0Gj9eTfw5I-c6szsxHZD_d2k';
      const targetChatId = chatId || process.env.TELEGRAM_CHAT_ID || '6925954635';

      const escapeHtml = (str: string = '') =>
        str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      const complaintHtml = `<b>🚨 NEW CUSTOMER COMPLAINT / MESSAGE 🚨</b>

👤 <b>Customer Name:</b> ${escapeHtml(complaint.customerName)}
📞 <b>Mobile Number:</b> <code>${escapeHtml(complaint.mobileNumber)}</code>
${complaint.orderId ? `🆔 <b>Order ID:</b> <code>#${escapeHtml(complaint.orderId)}</code>\n` : ''}
📅 <b>Date & Time:</b> ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })}

📝 <b>COMPLAINT / ISSUE DETAILS:</b>
${escapeHtml(complaint.issueDescription)}

✨ <i>Queen's Wardrobe Customer Support Bot</i>`;

      const telegramUrl = `https://api.telegram.org/bot${token}/sendMessage`;
      let response = await fetch(telegramUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: targetChatId,
          text: complaintHtml,
          parse_mode: 'HTML',
        }),
      });

      let data = await response.json();
      
      // If HTML formatting fails, retry without parse_mode (plain text)
      if (!data.ok) {
        const plainMsg = `🚨 NEW CUSTOMER COMPLAINT / MESSAGE 🚨\n\nCustomer Name: ${complaint.customerName}\nMobile: ${complaint.mobileNumber}\nOrder ID: ${complaint.orderId || 'N/A'}\n\nComplaint Details:\n${complaint.issueDescription}`;
        response = await fetch(telegramUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: targetChatId,
            text: plainMsg,
          }),
        });
        data = await response.json();
      }

      if (!data.ok) {
        console.error('Telegram API error for complaint:', data);
        return res.status(500).json({
          success: false,
          error: data.description || 'Failed to send complaint via Telegram API',
        });
      }

      return res.json({
        success: true,
        message: 'Complaint message sent to Telegram successfully!',
      });
    } catch (err: any) {
      console.error('Error in /api/telegram/send-complaint:', err);
      return res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
    }
  });

  // Vite Middleware for Development / Static serving for Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
