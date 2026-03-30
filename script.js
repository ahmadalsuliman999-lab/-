
// بيانات الاختبار
const myQuestions = [
    { q: "ما معنى كلمة 'Apple'؟", options: ["تفاحة", "موزة", "برتقالة", "عنب"], correct: 0 },
    { q: "كيف نقول 'مدرسة' بالإنجليزية؟", options: ["Home", "School", "Car", "Street"], correct: 1 },
    { q: "ما هو الفعل المساعد لـ (I)؟", options: ["is", "are", "am", "be"], correct: 2 }
];

let currentQ = 0, quizScore = 0;

// دالة تنظيف الشاشة (إخفاء كل شيء قبل إظهار المختار)
function resetDisplay() {
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('main-viewer').style.display = 'none';
    document.getElementById('placeholder-msg').style.display = 'none';
    document.getElementById('quiz-section').style.display = 'none';
    const about = document.getElementById('about-teacher-box');
    if (about) about.style.display = 'none';
}

function setActive(index) {
    const btns = document.querySelectorAll('.nav-btn');
    btns.forEach(btn => btn.classList.remove('active'));
    btns[index].classList.add('active');
}

// 1. قسم نبذة المدرس
// --- 1. تحديث محتوى واجهة المدرس في script.js ---
function showAbout() {
    resetDisplay();
    setActive(2);
    let aboutBox = document.getElementById('about-teacher-box');
    if (!aboutBox) {
        aboutBox = document.createElement('div');
        aboutBox.id = 'about-teacher-box';
        document.querySelector('.preview-area').appendChild(aboutBox);
    }
    
    // التنسيق الانسيابي السلس
    aboutBox.className = "mounira-profile-streamlined"; 
    
    aboutBox.innerHTML = `
        <div class="profile-stream-container fade-in-up">
            <header class="stream-header">
                <div class="teacher-initials">MA</div>
                <div class="header-text">
                    <h1>منيره عاصي</h1>
                    <p>خبيرة تكنولوجيا التعليم واللغة الإنجليزية</p>
                </div>
            </header>

            <div class="stream-content">
                <section class="content-section">
                    <h2><i class="fas fa-seedling"></i> رؤيتي التعليمية</h2>
                    <p>أؤمن بأن تعلم اللغة الإنجليزية رحلة ممتعة تبدأ بتبسيط المفهوم وتنتهي بإتقان المهارة. أسعى من خلال منصتي إلى تمكين الطلاب من تجاوز حاجز اللغة والوصول إلى التميز الأكاديمي.</p>
                </section>

                <section class="content-section">
                    <h2><i class="fas fa-book-open"></i> منهجية شاملة</h2>
                    <p>نعتمد أسلوباً تفاعلياً حديثاً يركز على بناء أساس قوي في القواعد (Grammar)، وتطوير مهارات النطق والكتابة من خلال التدريب المستمر والمتابعة الدورية.</p>
                </section>

                <section class="content-section">
                    <h2><i class="fas fa-bullseye"></i> التزام بالتميز</h2>
                    <p>التزامنا هو تقديم محتوى تعليمي عالي الجودة، يواكب المناهج الدراسية، ويضمن تفوق طلابنا في الامتحانات الرسمية والمحادثة اليومية.</p>
                </section>
            </div>

            <footer class="stream-footer">
                <h3>لأي استفسار أو تسجيل، لا تتردد في التواصل:</h3>
                <div class="contact-buttons-fancy">
                    <a href="tel:0932476225" class="fancy-btn btn-call">
                        <i class="fas fa-phone-alt"></i> اتصلي الآن
                    </a>
                    <a href="https://wa.me/963932476225" target="_blank" class="fancy-btn btn-whatsapp">
                        <i class="fab fa-whatsapp"></i> مراسلة واتساب
                    </a>
                </div>
            </footer>
        </div>
    `;
    aboutBox.style.display = 'block';
}

// 2. قسم الدروس
function goHome() {
    resetDisplay();
    setActive(0);
    document.getElementById('sidebar').style.display = 'block';
    document.getElementById('placeholder-msg').style.display = 'block';
    loadFiles(FOLDER_ID);
}

async function loadFiles(fId) {
    const list = document.getElementById('file-list');
    list.innerHTML = '<p style="padding:20px;">جاري التحميل...</p>';
    try {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files?q='${fId}'+in+parents+and+trashed=false&fields=files(id,name,mimeType)&key=${API_KEY}`);
        const data = await res.json();
        list.innerHTML = '';
        data.files.forEach(file => {
            const li = document.createElement('li');
            li.className = 'file-item';
            const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
            li.innerHTML = `<i class="fas ${isFolder?'fa-folder':'fa-file-pdf'}"></i> <span>${file.name}</span>`;
            li.onclick = () => {
                if (isFolder) loadFiles(file.id);
                else openFile(file.id);
            };
            list.appendChild(li);
        });
    } catch (e) { list.innerHTML = 'خطأ في الاتصال'; }
}

function openFile(id) {
    document.getElementById('placeholder-msg').style.display = 'none';
    const v = document.getElementById('main-viewer');
    v.style.display = 'block';
    v.src = `https://drive.google.com/file/d/${id}/preview`;
}

// 3. قسم الاختبار
function showOptions() {
    resetDisplay();
    setActive(1);
    document.getElementById('quiz-section').style.display = 'block';
    currentQ = 0; quizScore = 0;
    renderQuestion();
}

function renderQuestion() {
    const nextBtn = document.getElementById('nextBtn');
    const msg = document.getElementById('quiz-message');
    nextBtn.style.display = "none";
    msg.innerText = "";
    if (currentQ < myQuestions.length) {
        const item = myQuestions[currentQ];
        document.getElementById('questionText').innerText = item.q;
        document.getElementById('progressBar').style.width = (currentQ / myQuestions.length * 100) + "%";
        const container = document.getElementById('optionsContainer');
        container.innerHTML = "";
        item.options.forEach((opt, i) => {
            const btn = document.createElement('button');
            btn.innerText = opt; btn.className = "option-btn";
            btn.onclick = () => checkAnswer(i);
            container.appendChild(btn);
        });
    } else {
        document.getElementById('questionText').innerText = `انتهى الاختبار! نتيجتك: ${quizScore}/${myQuestions.length}`;
        document.getElementById('optionsContainer').innerHTML = `<button onclick="showOptions()" class="next-btn">إعادة</button>`;
    }
}

function checkAnswer(selected) {
    const correct = myQuestions[currentQ].correct;
    const btns = document.querySelectorAll('.option-btn');
    btns.forEach(b => b.disabled = true);
    if (selected === correct) { quizScore++; document.getElementById('quiz-message').innerText = "أحسنت! ✅"; }
    else { document.getElementById('quiz-message').innerText = "خطأ ❌"; }
    document.getElementById('nextBtn').style.display = "inline-block";
}

function loadNextQuestion() { currentQ++; renderQuestion(); }
///////////////////////////////
// 1. دالة البحث لتصفية الدروس
function filterLessons() {
    let input = document.getElementById('lessonSearch').value.toLowerCase();
    let items = document.querySelectorAll('.file-item');
    items.forEach(item => {
        let text = item.querySelector('span').textContent.toLowerCase();
        item.style.display = text.includes(input) ? "flex" : "none";
    });
}

// 2. تحديث دالة جلب الملفات (استبدل القديمة بهذه)
// 1. دالة البحث (أضيفيها في أي مكان في ملف script.js)
function filterLessons() {
    let input = document.getElementById('lessonSearch').value.toLowerCase();
    let items = document.querySelectorAll('.file-item');
    items.forEach(item => {
        let text = item.textContent.toLowerCase();
        item.style.display = text.includes(input) ? "flex" : "none";
    });
}

// 2. الدالة المحدثة لجلب الملفات (استبدلي القديمة بها)
async function loadFiles(fId) {
    const list = document.getElementById('file-list');
    const backBtn = document.getElementById('backBtn');
    
    // إخفاء/إظهار زر الرجوع
    if (backBtn) backBtn.style.display = (fId === FOLDER_ID) ? 'none' : 'block';

    // تنظيف القائمة وإظهار حالة التحميل فوراً (لحل مشكلتك)
    list.innerHTML = '<div class="loading-status"><i class="fas fa-spinner fa-spin"></i> جاري جلب الدروس...</div>';

    try {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files?q='${fId}'+in+parents+and+trashed=false&fields=files(id,name,mimeType)&key=${API_KEY}`);
        const data = await res.json();
        
        // مسح رسالة "جاري التحميل" بمجرد وصول الرد
        list.innerHTML = '';

        if (!data.files || data.files.length === 0) {
            list.innerHTML = '<p class="empty-msg">لا توجد دروس في هذا القسم حالياً.</p>';
            return;
        }

        data.files.forEach(file => {
            const li = document.createElement('li');
            li.className = 'file-item';
            
            let iconClass = 'fa-file-alt';
            if (file.mimeType === 'application/vnd.google-apps.folder') iconClass = 'fa-folder';
            else if (file.mimeType.includes('pdf')) iconClass = 'fa-file-pdf';
            else if (file.mimeType.includes('video')) iconClass = 'fa-play-circle';

            li.innerHTML = `<div class="file-info"><i class="fas ${iconClass}"></i> <span>${file.name}</span></div>`;
            li.onclick = () => {
                if (file.mimeType === 'application/vnd.google-apps.folder') loadFiles(file.id);
                else openFile(file.id);
            };
            list.appendChild(li);
        });
    } catch (e) { 
        // مسح رسالة التحميل وإظهار رسالة خطأ إذا فشل الاتصال
        list.innerHTML = '<p class="error-msg">خطأ في الاتصال، يرجى التحقق من الإنترنت.</p>'; 
    }
}
// دالة فتح وإغلاق القائمة الجانبية
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    sidebar.classList.toggle('active');
    overlay.style.display = sidebar.classList.contains('active') ? 'block' : 'none';
}

// تعديل دالة فتح الملف لتغلق القائمة في الموبايل
function openFile(id) {
    if (window.innerWidth <= 768) toggleSidebar(); // إغلاق القائمة بعد الاختيار
    document.getElementById('placeholder-msg').style.display = 'none';
    const v = document.getElementById('main-viewer');
    v.style.display = 'block';
    v.src = `https://drive.google.com/file/d/${id}/preview`;
}

// تعديل بسيط لدالة goHome لتظهر الدروس عند الضغط على أيقونة الرئيسية
function goHome() {
    resetDisplay();
    setActive(0);
    document.getElementById('sidebar').style.display = 'block';
    document.getElementById('placeholder-msg').style.display = 'block';
    // لا نحتاج لاستدعاء loadFiles مجدداً إذا كانت محملة، لكن للتأكيد:
    loadFiles(FOLDER_ID);
}



window.onload = showAbout;