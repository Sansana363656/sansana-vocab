let currentDay = 1; // เริ่มต้นที่วันที่ 1

async function loadVocab(day) {
    const jsonFile = `vocab_day${day}.json`; // สร้างชื่อไฟล์อัตโนมัติ เช่น vocab_day1.json, vocab_day2.json
    const container = document.getElementById('vocab-container');
    const dayDisplay = document.getElementById('current-day-display');
    
    dayDisplay.innerText = `📖 คำศัพท์วันที่ ${day}`;
    
    try {
        const response = await fetch(jsonFile);
        if (!response.ok) throw new Error(`ไม่พบไฟล์ ${jsonFile}`);

        const data = await response.json();
        container.innerHTML = '';

        data.vocabulary_list.forEach(item => {
            const card = document.createElement('div');
            card.className = 'word-card';
            card.innerHTML = `
                <h2 class="word-eng">${item.word}</h2>
                <p style="color:#95a5a6; font-style:italic;">(${item.type})</p>
                <p class="word-reading">อ่านว่า: ${item.reading}</p>
                <p class="word-thai">แปลว่า: ${item.meaning}</p>
            `;

            card.onclick = () => {
                window.speechSynthesis.cancel();
                // พูดอังกฤษ
                const eng = new SpeechSynthesisUtterance(item.word);
                eng.lang = 'en-US';
                window.speechSynthesis.speak(eng);
                // พูดไทย
                const thai = new SpeechSynthesisUtterance(item.meaning);
                const voices = window.speechSynthesis.getVoices();
                const thaiVoice = voices.find(v => v.lang.startsWith('th'));
                if (thaiVoice) thai.voice = thaiVoice;
                thai.lang = 'th-TH';
                window.speechSynthesis.speak(thai);
            };
            container.appendChild(card);
        });

        // อัปเดตสถานะปุ่ม
        document.getElementById('prevBtn').disabled = (day === 1);

    } catch (error) {
        console.error(error);
        container.innerHTML = `<p style="color:red; text-align:center;">⚠️ ยังไม่มีข้อมูลของวันที่ ${day}<br>(กรุณาสร้างไฟล์ ${jsonFile} ไว้ในโฟลเดอร์)</p>`;
    }
}

// ตั้งค่าปุ่มกด
document.getElementById('prevBtn').onclick = () => {
    if (currentDay > 1) {
        currentDay--;
        loadVocab(currentDay);
    }
};

document.getElementById('nextBtn').onclick = () => {
    currentDay++;
    loadVocab(currentDay);
};

// โหลดครั้งแรก
window.speechSynthesis.onvoiceschanged = () => {};
loadVocab(currentDay);