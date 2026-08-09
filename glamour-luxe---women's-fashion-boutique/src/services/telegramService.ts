import { Order } from '../types';

export interface TelegramConfig {
  botToken: string;
  chatId: string;
  autoSendEnabled: boolean;
}

export interface ComplaintData {
  customerName: string;
  mobileNumber: string;
  orderId?: string;
  issueDescription: string;
}

const STORAGE_KEY = 'queens_wardrobe_telegram_config';

export function getTelegramConfig(): TelegramConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load Telegram config:', e);
  }
  return {
    botToken: '8795154644:AAF0zvp8Sv9c3YCEdDm3G569yy4IlhFfKbc',
    chatId: '6925954635',
    autoSendEnabled: true,
  };
}

export function saveTelegramConfig(config: TelegramConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save Telegram config:', e);
  }
}

export async function sendOrderToTelegram(
  order: Order,
  customConfig?: TelegramConfig
): Promise<{ success: boolean; error?: string }> {
  const config = customConfig || getTelegramConfig();

  const botToken = config.botToken || '8795154644:AAF0zvp8Sv9c3YCEdDm3G569yy4IlhFfKbc';
  const chatId = config.chatId || '6925954635';

  // Helper function to format order message
  const itemsList = order.items
    ? order.items
        .map(
          (item: any, idx: number) =>
            `  ${idx + 1}. *${item.product?.name || 'Product'}*\n     • Size: \`${item.selectedSize}\` | Qty: \`${item.quantity}\` pcs | Price: ৳${(item.product?.price || 0) * item.quantity}`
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

  // Create lightweight order clone without large base64 image strings
  const sanitizedOrder = {
    ...order,
    items: order.items?.map((item) => ({
      ...item,
      product: {
        id: item.product?.id,
        name: item.product?.name || 'Product',
        price: item.product?.price || 0,
        sizes: item.product?.sizes || [],
        fabric: item.product?.fabric || '',
      },
    })),
  };

  try {
    // 1. Try sending via backend API route first
    const res = await fetch('/api/telegram/send-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        order: sanitizedOrder,
        config: { botToken, chatId },
      }),
    });

    if (res.ok) {
      const text = await res.text();
      let data: any = {};
      try { data = JSON.parse(text); } catch { data = {}; }
      if (data.success) return { success: true };
    }
  } catch {
    // If backend endpoint is missing (e.g. Netlify static hosting) or fails, fallback to direct fetch
  }

  // 2. Direct fallback send to Telegram API (Works on Netlify, static hosting, GitHub Pages)
  try {
    const directRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramMessage,
        parse_mode: 'Markdown',
      }),
    });

    const directData = await directRes.json();
    if (directData.ok) {
      return { success: true };
    } else {
      return {
        success: false,
        error: directData.description || 'Telegram API error',
      };
    }
  } catch (err: any) {
    console.error('Direct Telegram API error:', err);
    return {
      success: false,
      error: err.message || 'Network error sending to Telegram',
    };
  }
}

export async function sendTestTelegramMessage(
  botToken: string,
  chatId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch('/api/telegram/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ botToken, chatId }),
    });

    if (res.ok) {
      const text = await res.text();
      let data: any = {};
      try { data = JSON.parse(text); } catch { data = {}; }
      if (data.success) return { success: true };
    }
  } catch {
    // Fallback on static host
  }

  try {
    const testMsg = `🎉 *QUEEN'S WARDROBE TELEGRAM BOT TEST* 🎉\n\n✅ Connection Successful!\nOrders will now be sent automatically to this Telegram chat when customers place an order on your website.`;
    const directRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: testMsg,
        parse_mode: 'Markdown',
      }),
    });
    const directData = await directRes.json();
    if (directData.ok) return { success: true };
    return { success: false, error: directData.description || 'Test failed' };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
}

export async function sendComplaintToTelegram(
  complaint: ComplaintData
): Promise<{ success: boolean; error?: string }> {
  // Complaint specific Telegram Bot Token
  const botToken = '8682018341:AAEYM9gsJ2Z0Gj9eTfw5I-c6szsxHZD_d2k';
  const chatId = '6925954635';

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

  // 1. Try sending via backend API route first
  try {
    const res = await fetch('/api/telegram/send-complaint', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        complaint,
        chatId,
        botToken,
      }),
    });

    if (res.ok) {
      const text = await res.text();
      let data: any = {};
      try { data = JSON.parse(text); } catch { data = {}; }
      if (data.success) return { success: true };
    }
  } catch {
    // Fallback on static host
  }

  // 2. Direct fallback send to Telegram API (Netlify / Static Hosting)
  try {
    let directRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: complaintHtml,
        parse_mode: 'HTML',
      }),
    });
    let directData = await directRes.json();
    
    // Retry without parse_mode if HTML parsing fails
    if (!directData.ok) {
      const plainMsg = `🚨 NEW CUSTOMER COMPLAINT / MESSAGE 🚨\n\nCustomer Name: ${complaint.customerName}\nMobile: ${complaint.mobileNumber}\nOrder ID: ${complaint.orderId || 'N/A'}\n\nComplaint Details:\n${complaint.issueDescription}`;
      directRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: plainMsg,
        }),
      });
      directData = await directRes.json();
    }

    if (directData.ok) return { success: true };
    return { success: false, error: directData.description || 'Failed to send complaint' };
  } catch (err: any) {
    console.error('Telegram complaint network error:', err);
    return {
      success: false,
      error: err.message || 'Network error sending to Telegram',
    };
  }
}
