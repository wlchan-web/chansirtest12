import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    // 🔑 關鍵 1：今次要接收埋 image
    const { message, image } = await req.json();

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-flash-latest" 
    });

    const prompt = `你依家係一個專業、有耐性嘅香港小學數學老師。
    請用繁體中文（可夾雜少少廣東話）解答以下問題。
    如果學生有提供圖片，請根據圖片內嘅數學題作答：\n\n學生問題：${message || "請解答圖片中嘅數學題"}`;

    // 準備傳送畀 Gemini 嘅資料陣列
    let contentArray = [prompt];

    // 🔑 關鍵 2：如果前端有傳相過嚟，我哋要將佢轉譯畀 Google 睇
    if (image) {
      // 拆解 Base64 格式 (例如 data:image/png;base64,iVBORw0KGgo...)
      const [header, base64Data] = image.split(';base64,');
      const mimeType = header.replace('data:', '');

      contentArray.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    // 將文字同圖片一齊送去大腦
    const result = await model.generateContent(contentArray);
    const response = await result.response;
    const text = response.text();

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Vercel Error:", error.message);
    return new Response(JSON.stringify({ 
      error: "阿 Sir 戴緊老花眼鏡，請等陣！",
      details: error.message 
    }), { status: 500 });
  }
}