let currentDay = 1;
const totalDays = 100; // ตั้งเป้าไว้ที่ 100 วัน (3000 คำ)

async function loadVocab(day) {
    const jsonFile = `vocab_day${day}.json`;
    const container = document.getElementById('vocab-container');
    document.getElementById('current-day-display').innerText = `📖 คำศัพท์วันที่ ${day}`;
    
    try {
        const response = await fetch(jsonFile);
        if (!response.ok) throw new Error();
        const data = await response.json();
        renderCards(data.vocabulary_list);
        currentDay = day;
    } catch (error) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 50px;">
            <p style="color:red; font-size: 20px;">⚠️ ยังไม่มีข้อมูลของวันที่ ${day}</p>
        </div>`;
    }
}

// ฟังก์ชันสร้างการ์ดคำศัพท์
function renderCards(list) {
    const container = document.getElementById('vocab-container');
    container.innerHTML = '';
    list.forEach(item => {
        const card = document.createElement('div');
        card.className = 'word-card';
        card.innerHTML = `
            <h2 class="word-eng">${item.word}</h2>
            <p style="color:#7f8c8d; font-style:italic;">(${item.type})</p>
            <p class="word-reading">อ่านว่า: ${item.reading}</p>
            <p class="word-thai">แปลว่า: ${item.meaning}</p>
        `;
        card.onclick = () => {
            window.speechSynthesis.cancel();
            const eng = new SpeechSynthesisUtterance(item.word);
            eng.lang = 'en-US';
            window.speechSynthesis.speak(eng);
            const thai = new SpeechSynthesisUtterance(item.meaning);
            const voices = window.speechSynthesis.getVoices();
            thai.voice = voices.find(v => v.lang.startsWith('th')) || null;
            thai.lang = 'th-TH';
            window.speechSynthesis.speak(thai);
        };
        container.appendChild(card);
    });
}

// === ระบบค้นหา 3000 คำ ===
document.getElementById('searchInput').oninput = async (e) => {
    const query = e.target.value.toLowerCase();
    if (query.length < 2) { // ค้นหาเมื่อพิมพ์ 2 ตัวอักษรขึ้นไป
        if (query.length === 0) loadVocab(currentDay);
        return;
    }

    let results = [];
    document.getElementById('current-day-display').innerText = `🔍 กำลังค้นหา: "${query}"`;

    // วนลูปตรวจดูทุกไฟล์ที่อัปโหลดไว้แล้ว (ในที่นี้ลองตรวจถึงวันที่ 100)
    for (let i = 1; i <= totalDays; i++) {
        try {
            const res = await fetch(`vocab_day${i}.json`);
            if (!res.ok) continue; // ถ้ายังไม่มีไฟล์วันนั้นให้ข้ามไป
            const data = await res.json();
            const match = data.vocabulary_list.filter(item => 
                item.word.toLowerCase().includes(query) || 
                item.meaning.includes(query)
            );
            if (match.length > 0) results = [...results, ...match];
        } catch (err) { break; } // หยุดถ้าหาไฟล์ไม่เจอแล้ว
    }
    renderCards(results);
};

// ปุ่มควบคุมเดิม
document.getElementById('prevBtn').onclick = () => { if (currentDay > 1) loadVocab(currentDay - 1); };
document.getElementById('nextBtn').onclick = () => loadVocab(currentDay + 1);
document.getElementById('goBtn').onclick = () => {
    const day = parseInt(document.getElementById('dayInput').value);
    if (day > 0) loadVocab(day);
};

window.speechSynthesis.onvoiceschanged = () => {};
loadVocab(currentDay);