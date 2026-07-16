# ระบบ Hybrid Chatbot สำหรับธุรกิจคอนโดมือ 2 (Facebook Messenger)

ระบบนี้เป็น Chatbot ที่พัฒนาด้วย Node.js (Express) ซึ่งทำหน้าที่เป็น Webhook รับข้อความจาก Facebook Messenger และใช้ OpenAI GPT ในการตอบคำถามลูกค้า โดยดึงข้อมูลคอนโดแบบ Real-time จาก Google Sheets

## คุณสมบัติ
- เชื่อมต่อกับ Facebook Messenger
- ดึงข้อมูลจาก Google Sheets (ชื่อโครงการ, ขนาด, ชั้น, ราคา)
- ใช้ OpenAI GPT-4o ในการตอบคำถามภาษาไทย
- ระบบ Hybrid: ตอบคำถามทั่วไปได้ แต่จะส่งต่อให้แอดมินเมื่อเป็นเรื่องสำคัญ (การเงิน, สัญญา, ต่อราคา)

---

## ขั้นตอนการติดตั้งและตั้งค่า

### 1. การตั้งค่า Google Sheets API
1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/)
2. สร้างโปรเจกต์ใหม่ และเปิดใช้งาน **Google Sheets API**
3. ไปที่ **Credentials** > **Create Credentials** > **Service Account**
4. สร้าง Service Account และดาวน์โหลดไฟล์ JSON Key
5. คัดลอก `client_email` และ `private_key` ไปใส่ในไฟล์ `.env`
6. สร้าง Google Sheet และ **แชร์ (Share)** สิทธิ์การอ่านให้กับอีเมลของ Service Account
7. คัดลอก **Sheet ID** จาก URL ของ Google Sheet (อยู่ระหว่าง `/d/` และ `/edit`)

### 2. การตั้งค่า Facebook Developer Account
1. ไปที่ [Facebook Developers](https://developers.facebook.com/) และสร้าง App ประเภท **Business**
2. เพิ่มผลิตภัณฑ์ **Messenger** เข้าไปใน App
3. เชื่อมต่อกับ Facebook Page ที่ต้องการใช้งาน
4. สร้าง **Page Access Token** และคัดลอกไปใส่ในไฟล์ `.env`
5. ในส่วนของ **Webhooks**:
   - Callback URL: (URL ของเซิร์ฟเวอร์ที่คุณ Deploy เช่น `https://your-domain.com/webhook`)
   - Verify Token: (กำหนดเองและนำไปใส่ในไฟล์ `.env`)
   - เลือก Subscription Fields: `messages` และ `messaging_postbacks`

### 3. การตั้งค่า OpenAI API
1. ไปที่ [OpenAI Platform](https://platform.openai.com/)
2. สร้าง API Key ใหม่
3. คัดลอกไปใส่ในไฟล์ `.env`

---

## การรันระบบในเครื่อง (Local Development)

1. ติดตั้ง dependencies:
   ```bash
   npm install
   ```

2. สร้างไฟล์ `.env` จากตัวอย่าง:
   ```bash
   cp .env.example .env
   ```
   (แล้วแก้ไขข้อมูลตามที่ตั้งค่าไว้ในขั้นตอนก่อนหน้า)

3. รันเซิร์ฟเวอร์:
   ```bash
   node src/app.js
   ```

---

## โครงสร้างข้อมูลใน Google Sheet
โปรดจัดเรียงข้อมูลใน **Sheet1** ดังนี้ (เริ่มจากแถวที่ 2):
- คอลัมน์ A: ชื่อโครงการ
- คอลัมน์ B: ขนาด (เช่น 30 ตร.ม.)
- คอลัมน์ C: ชั้น
- คอลัมน์ D: ราคา (เช่น 2,500,000 บาท)

---

## เงื่อนไขการตอบกลับพิเศษ
Bot จะตอบว่า **"รอแอดมินติดต่อกลับ"** เมื่อตรวจพบคำสำคัญที่เกี่ยวกับ:
- เอกสารการเงิน / การกู้ธนาคาร
- ข้อมูลส่วนตัว (เบอร์โทร, บัตรประชาชน)
- การเจรจาราคา / ขอส่วนลด
- การทำสัญญา / การจอง
