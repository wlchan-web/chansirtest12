"use client";
import { useState } from 'react';

export default function Home() {
  const [input, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [chatLog, setChatLog] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // 處理學生上載圖片，轉成 Base64
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const sendMessage = async () => {
    if (!input && !image) return; // 冇打字又冇圖就唔俾撳發送
    
    // 顯示學生嘅問題 (記錄低先，然後清空輸入框)
    const currentInput = input;
    const currentImage = image;
    
    setChatLog(prev => [...prev, { role: "user", text: currentInput, img: currentImage }]);
    setIsLoading(true);
    setInput(""); 
    setImage(null); 
    
    try {
      // 呼叫我哋嘅後端 API
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // 🔑 關鍵位：呢度個名一定要叫 message，同 route.js 嘅 req.json() 對齊！
        body: JSON.stringify({ message: currentInput, image: currentImage })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        // 成功收到回覆，讀取 data.text
        setChatLog(prev => [...prev, { role: "ai", text: data.text }]);
      } else {
        // 如果 API 彈 Error，連埋死因一齊顯示，方便阿 Sir 睇
        const errorMsg = data.error + (data.details ? ` \n🔍 死因：${data.details}` : "");
        setChatLog(prev => [...prev, { role: "ai", text: errorMsg }]);
      }
      
    } catch (error) {
      setChatLog(prev => [...prev, { role: "ai", text: "網絡錯誤，請檢查連線再試一次。" }]);
    }
    
    setIsLoading(false);
  };

  return (
    <div style={{ padding: "30px", maxWidth: "700px", margin: "auto", fontFamily: "sans-serif" }}>
      <h1 style={{ borderBottom: "2px solid #333", paddingBottom: "10px" }}>👨‍🏫 AI陳Sir 幫緊你幫緊你(Gemini 驅動)</h1>
      
      {/* 對話顯示區 */}
      <div style={{ height: "500px", overflowY: "auto", border: "1px solid #ccc", padding: "15px", borderRadius: "8px", marginBottom: "15px", backgroundColor: "#f9f9f9" }}>
        {chatLog.length === 0 && <p style={{ color: "#666", textAlign: "center" }}>同學，有咩數學題唔識？影張相或者打字問我啦！</p>}
        
        {chatLog.map((msg, i) => (
          <div key={i} style={{ marginBottom: "15px", textAlign: msg.role === "user" ? "right" : "left" }}>
            <span style={{ display: "inline-block", padding: "12px", borderRadius: "8px", backgroundColor: msg.role === "user" ? "#007bff" : "#e9ecef", color: msg.role === "user" ? "white" : "black", maxWidth: "80%", textAlign: "left", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              <strong>{msg.role === "user" ? "你" : "阿 Sir"}: </strong><br/>
              {msg.img && <img src={msg.img} alt="upload" style={{ maxWidth: "200px", display: "block", marginBottom: "8px", borderRadius: "4px" }} />}
              {msg.text}
            </span>
          </div>
        ))}
        {isLoading && <p style={{ color: "#888", textAlign: "left" }}>阿 Sir 睇緊你條數...</p>}
      </div>

      {/* 輸入區 */}
      <div style={{ display: "flex", gap: "10px", flexDirection: "column" }}>
        {image && <p style={{ fontSize: "12px", color: "green", margin: 0 }}>✅ 圖片已選擇</p>}
        <div style={{ display: "flex", gap: "10px" }}>
          <input type="file" accept="image/*" onChange={handleImageUpload} style={{ width: "220px" }} />
          <input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="輸入問題，按 Enter 發送..." 
            style={{ flex: 1, padding: "10px", borderRadius: "4px", border: "1px solid #ccc" }} 
          />
          <button onClick={sendMessage} disabled={isLoading} style={{ padding: "10px 20px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: isLoading ? "not-allowed" : "pointer", fontWeight: "bold" }}>
            發送
          </button>
        </div>
      </div>
    </div>
  );
}