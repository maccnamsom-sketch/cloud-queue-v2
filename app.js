import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

// คอนฟิกของคุณที่ส่งมา
const firebaseConfig = {
    apiKey: "AIzaSyAJkNk5UygixUiIIEKHD28-PizlxEsdF5g",
    authDomain: "cloud-queue-system-526e7.firebaseapp.com",
    projectId: "cloud-queue-system-526e7",
    storageBucket: "cloud-queue-system-526e7.firebasestorage.app",
    messagingSenderId: "277927284060",
    appId: "1:277927284060:web:b3daa0b87f9aa8239b0599",
    measurementId: "G-X75ND8GYY3"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const customerNameInput = document.getElementById('customerName');
const getQueueBtn = document.getElementById('getQueueBtn');
const queueList = document.getElementById('queueList');
const queueCountText = document.getElementById('queueCount');

// 1. ฟังชั่นกดรับคิว
getQueueBtn.addEventListener('click', async () => {
    const name = customerNameInput.value.trim();
    if (name === "") return alert("กรุณาใส่ชื่อด้วยครับ");

    try {
        getQueueBtn.disabled = true;
        getQueueBtn.innerText = "กำลังจอง...";
        
        await addDoc(collection(db, "queues"), {
            name: name,
            timestamp: serverTimestamp()
        });

        customerNameInput.value = '';
        getQueueBtn.disabled = false;
        getQueueBtn.innerText = "กดรับคิวใหม่ 📥";
    } catch (e) {
        console.error(e);
        alert("เกิดข้อผิดพลาด! เช็คการตั้งค่า Rules ใน Firebase");
    }
});

// 2. ฟังชั่นดึงข้อมูลคิวแบบ Real-time (Auto Update)
const q = query(collection(db, "queues"), orderBy("timestamp", "asc"));
onSnapshot(q, (snapshot) => {
    queueList.innerHTML = '';
    queueCountText.innerText = `${snapshot.size} คิว`;

    if (snapshot.empty) {
        queueList.innerHTML = '<div class="text-center py-10 text-slate-400 text-sm">ยังไม่มีคิวในขณะนี้</div>';
        return;
    }

    snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;

        queueList.innerHTML += `
            <div class="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all border-l-4 border-l-blue-500">
                <div class="flex items-center">
                    <div class="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs mr-3">คิว</div>
                    <span class="text-slate-700 font-bold">${data.name}</span>
                </div>
                <button onclick="clearQueue('${id}')" class="text-slate-300 hover:text-red-500 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                </button>
            </div>
        `;
    });
});

// 3. ฟังชั่นลบคิว (เรียกดึงผ่าน window เพื่อให้เรียกจาก HTML ได้)
window.clearQueue = async (id) => {
    if(confirm("จัดการคิวนี้เสร็จสิ้นแล้วใช่ไหม?")) {
        await deleteDoc(doc(db, "queues", id));
    }
};