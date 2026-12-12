// api/ctf.js — 運行於 Vercel 伺服器端，學生無法透過檢視原始碼看到此檔案

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const ANSWERS = {
  1: "FLAG{white_ink_jade_2026}",
  2: "FLAG{html_comment_secret}",
  3: "FLAG{vip_button_unlocked}",
  4: "FLAG{client_price_tampered}",
  5: "FLAG{caesar_coupon_master}",
  6: "FLAG{robots_txt_warehouse}",
  7: "FLAG{idor_boss_order_101}",
  8: "FLAG{svg_metadata_treasure}",
  9: "FLAG{a1z26_bot_cracked}",
  10: "FLAG{cookie_admin_vault}"
};

const TEACHER_HINTS = [
  { id: 1, title: "隱形文字（首頁公告欄）", flag: ANSWERS[1], hints: ["看看首頁的限時公告欄，白色框框裡好像藏著字。", "用滑鼠在空白處拖曳反白。", "反白後看到的文字就是答案。"] },
  { id: 2, title: "HTML 原始碼註解（頁尾）", flag: ANSWERS[2], hints: ["工程師寫網頁時留下的備忘錄，畫面看不到。", "按 Ctrl+U 檢視網頁原始碼，搜尋 footer 或 <!--。", "在頁尾註解標籤裡面即可找到 Flag。"] },
  { id: 3, title: "解鎖停用按鈕（星玉列表）", flag: ANSWERS[3], hints: ["限量南水星玉吊飾的 VIP 贈品按鈕變成灰色不能點。", "對灰色按鈕按右鍵 → 檢查（F12）。", "刪除 <button> 上的 disabled 屬性後點擊即可領取。"] },
  { id: 4, title: "前端價格竄改（購物車）", flag: ANSWERS[4], hints: ["傳說星玉寶箱 99,999 元，但錢包只有 500 元。", "按 F12 檢查購物車商品的 HTML 屬性。", "將 data-price 改成 100 以下再按結帳。"] },
  { id: 5, title: "凱撒密碼（優惠券專區）", flag: ANSWERS[5], hints: ["折價碼是一串被位移過的英文字母（VWDUMDGH）。", "嘗試將每個字母往前推 3 格（凱撒密碼）。", "解出單字 STARJADE 後輸入兌換即可。"] },
  { id: 6, title: "robots.txt 路徑外洩", flag: ANSWERS[6], hints: ["網站有公開檔案用來告訴搜尋引擎別抓哪些路徑。", "在網址列後方加上 /robots.txt。", "前往裡面提到的 /secret-warehouse 路徑。"] },
  { id: 7, title: "IDOR 越權查詢（我的訂單）", flag: ANSWERS[7], hints: ["點開我的訂單後，注意瀏覽器網址列。", "網址結尾是 /order?id=102。", "把網址改成 /order?id=101 就能看到所長的機密訂單。"] },
  { id: 8, title: "SVG 圖片 Metadata（星玉列表）", flag: ANSWERS[8], hints: ["南水星玉誕生紀念海報裡藏著設計師的備註。", "對海報按右鍵 → 檢查（F12）。", "展開 <svg> 裡面的 <metadata> 與 <desc> 標籤。"] },
  { id: 9, title: "A1Z26 數字密碼（客服中心）", flag: ANSWERS[9], hints: ["星玉客服機器人給了一串數字線索。", "這是 A1Z26 密碼（A=1, B=2 ... Z=26）。", "將數字還原成英文單字（OPEN）傳給客服即可。"] },
  { id: 10, title: "Cookie 身分偽造（會員中心）", flag: ANSWERS[10], hints: ["網站靠瀏覽器的 Cookie 判斷你是訪客還是所長。", "按 F12 → Application → Cookies。", "將 role 從 guest 改成 admin 後重新整理。"] }
];

export default function handler(req, res) {
  const { action } = req.query;
  const body = req.body || {};

  // 1. 驗證學生提交的 Flag
  if (req.method === "POST" && action === "verify") {
    const qId = Number(body.qId);
    const input = String(body.flag || "").trim().toLowerCase();
    const expected = (ANSWERS[qId] || "").toLowerCase();
    if (!expected) return res.status(400).json({ correct: false, msg: "無效題號" });
    return res.status(200).json({ correct: input === expected });
  }

  // 2. 第 3 題：解鎖 VIP 按鈕後向後端領取 Flag
  if (req.method === "POST" && action === "claim_vip") {
    return res.status(200).json({ flag: ANSWERS[3] });
  }

  // 3. 第 4 題：購物車結帳（刻意信任前端傳來的單價，示範前端價格竄改漏洞）
  if (req.method === "POST" && action === "checkout") {
    const price = Number(body.price);
    const qty = Number(body.qty || 1);
    if (qty > 0 && price * qty <= 500) {
      return res.status(200).json({ success: true, flag: ANSWERS[4] });
    }
    return res.status(200).json({ success: false, msg: "錢包餘額不足（僅剩 500 元）！" });
  }

  // 4. 第 5 題：優惠券凱撒密碼兌換（VWDUMDGH -> STARJADE）
  if (req.method === "POST" && action === "coupon") {
    const code = String(body.code || "").trim().toUpperCase();
    if (code === "STARJADE") {
      return res.status(200).json({ success: true, flag: ANSWERS[5] });
    }
    return res.status(200).json({ success: false, msg: "無效的折價碼！" });
  }

  // 5. 第 6 題：秘密寶庫
  if (req.method === "GET" && action === "warehouse") {
    return res.status(200).json({ flag: ANSWERS[6] });
  }

  // 6. 第 7 題：IDOR 訂單查詢
  if (req.method === "GET" && action === "order") {
    const id = String(req.query.id || "");
    if (id === "101") {
      return res.status(200).json({ id: "101", owner: "南水所長", item: "機密星玉帳本", note: ANSWERS[7] });
    }
    return res.status(200).json({ id: "102", owner: "目前訪客", item: "南水星玉手鍊 x 2", note: "感謝收藏南水星玉！" });
  }

  // 7. 第 9 題：客服機器人 A1Z26 驗證
  if (req.method === "POST" && action === "support") {
    const msg = String(body.msg || "").trim().toUpperCase();
    if (msg === "OPEN") {
      return res.status(200).json({ reply: `通關密語正確！這是誕生所機密旗幟：${ANSWERS[9]}` });
    }
    return res.status(200).json({ reply: "提示密碼：15-16-5-14（請還原成英文單字告訴我）" });
  }

  // 8. 第 10 題：真實讀取 HTTP Cookie 驗證所長權限
  if (req.method === "GET" && action === "vault") {
    const cookieHeader = req.headers.cookie || "";
    const isAdmin = cookieHeader.split(";").some(c => c.trim() === "role=admin");
    if (isAdmin) {
      return res.status(200).json({ authorized: true, flag: ANSWERS[10] });
    }
    return res.status(200).json({ authorized: false, msg: "權限不足：目前身分為 guest" });
  }

  // 9. 教師後台登入（驗證密碼或 Firestore 自訂密碼後回傳完整題庫與解答）
  if (req.method === "POST" && action === "admin_login") {
    if (body.customVerified === true || body.password === ADMIN_PASSWORD) {
      return res.status(200).json({ ok: true, questions: TEACHER_HINTS });
    }
    return res.status(401).json({ ok: false, msg: "密碼錯誤" });
  }

  return res.status(404).json({ error: "Unknown action" });
}
