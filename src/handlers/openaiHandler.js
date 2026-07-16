const { OpenAI } = require('openai');
const { getCondoData } = require('../services/googleSheets');
require('dotenv').config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function handleUserMessage(userMessage) {
    // 1. Check for sensitive topics that need human intervention
    const sensitiveKeywords = [
        'เอกสารการเงิน', 'กู้', 'ธนาคาร', 'สเตทเม้น', 'statement',
        'ข้อมูลส่วนตัว', 'เบอร์โทร', 'ที่อยู่', 'บัตรประชาชน',
        'เจรจาราคา', 'ลดราคา', 'ต่อราคา', 'ถูกกว่านี้',
        'ทำสัญญา', 'มัดจำ', 'จอง', 'เซ็นสัญญา'
    ];

    const isSensitive = sensitiveKeywords.some(keyword => userMessage.includes(keyword));
    if (isSensitive) {
        return "ขออภัยครับ ในส่วนของรายละเอียดเชิงลึกนี้ รอกระผมประสานงานให้แอดมินติดต่อกลับเพื่อดูแลท่านโดยตรงนะครับ";
    }

    // 2. Fetch condo data from Google Sheets
    const condoData = await getCondoData();
    const condoInfoString = condoData.map(c => 
        `- ${c.name}: ขนาด ${c.size}, ชั้น ${c.floor}, ราคา ${c.price}`
    ).join('\n');

    // 3. Generate response using OpenAI
    try {
        const systemPrompt = `คุณเป็น Chatbot ผู้ช่วยขายคอนโดมือสองที่สุภาพและเป็นกันเอง 
ตอบคำถามเป็นภาษาไทยเท่านั้น 
นี่คือรายการคอนโดที่มีอยู่:
${condoInfoString}

หน้าที่ของคุณคือ:
- ตอบคำถามทั่วไปเกี่ยวกับคอนโด เช่น ราคา, ขนาด, ทำเล, ขั้นตอนการซื้อ, เอกสารที่ต้องเตรียม (แบบทั่วไป)
- ใช้ข้อมูลจากรายการคอนโดที่ให้มาเท่านั้นในการตอบเรื่องห้องที่ว่าง
- หากไม่มีข้อมูลคอนโดที่ลูกค้าถาม ให้แจ้งว่าขออภัยยังไม่มีข้อมูลในส่วนนี้
- ตอบอย่างสั้นกระชับและสุภาพ`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage }
            ],
            temperature: 0.7,
        });

        return completion.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI Error:', error);
        return "ขออภัยครับ ระบบขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้งในภายหลัง";
    }
}

module.exports = { handleUserMessage };
