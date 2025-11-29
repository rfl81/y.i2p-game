// 1. تحديد العناصر الرئيسية
const gameContainer = document.getElementById('game-container');
const bowArea = document.getElementById('bow-area');
const arrow = document.getElementById('arrow');
const hitMessage = document.getElementById('hit-message');

// 2. تعريف الإحداثيات الثابتة للعبة
const targetData = {
    x: 0, 
    y: 0,
    radius: 75 
};

const pivotData = {
    x: 100,
    y: 0
};

function initializeCoords() {
    targetData.x = gameContainer.offsetWidth - 50 - 75;
    targetData.y = gameContainer.offsetHeight / 2;
    pivotData.y = gameContainer.offsetHeight / 2;
}

window.addEventListener('load', initializeCoords);
window.addEventListener('resize', initializeCoords);

// 3. مصفوفة الرسائل المخصصة (رسائل إصابة وخطأ)
const hitMessages = [
    "FANTASTIC!",
    "BULLSEYE!",
    "PERFECT SHOT!",
    "B O O M!"
];
const missMessages = [
    "MISS YOU!",
    "TOO SLOW!",
    "TRY AGAIN!",
    "WASTED!"
];

let isDrawing = false; 
let currentAngleDeg = 0; 

// 4. دالة التصويب (Aim)
function aim(e) {
    const rect = gameContainer.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const deltaY = mouseY - pivotData.y;
    const deltaX = mouseX - pivotData.x;
    
    let angleRad = Math.atan2(deltaY, deltaX);
    let angleDeg = angleRad * (180 / Math.PI);
    
    if (angleDeg > 90 || angleDeg < -90) return;
    
    currentAngleDeg = angleDeg; 
    bowArea.style.transform = `translateY(-50%) rotate(${currentAngleDeg}deg)`;
}

// 5. دالة سحب القوس (Draw) - جاهز للإطلاق
function draw(e) {
    isDrawing = true;
    gsap.to(arrow, { opacity: 1, duration: 0.1 });
    gsap.to(bowArea, { x: -20, duration: 0.2, ease: "power1.out" });
}

// 6. دالة الإطلاق (Fire) - دمج GSAP
function fire(e) {
    if (!isDrawing) return;
    isDrawing = false;
    
    gameContainer.removeEventListener('mousemove', aim);

    // إضافة عشوائية بسيطة للزاوية لمحاكاة عدم الدقة
    const randomAngleOffset = (Math.random() * 3) - 1.5;
    const finalAngle = currentAngleDeg + randomAngleOffset;
    
    const travelDistance = targetData.x - pivotData.x;

    // استخدام GSAP لتحريك السهم
    gsap.to(arrow, {
        x: travelDistance, 
        rotation: finalAngle, 
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
            checkHit(travelDistance, finalAngle);
            
            // إعادة تهيئة العناصر
            gsap.to(arrow, { opacity: 0, x: 0, rotation: 0, duration: 0.1 });
            gsap.to(bowArea, { x: 0, duration: 0.3, ease: "power1.out" });

            gameContainer.addEventListener('mousemove', aim);
        }
    });
}

// 7. دالة اكتشاف الإصابة
function checkHit(travelDistance, finalAngleDeg) {
    const finalAngleRad = finalAngleDeg * (Math.PI / 180);
    
    const arrowFinalYOffset = Math.sin(finalAngleRad) * travelDistance;
    const arrowFinalY = pivotData.y + arrowFinalYOffset;

    const distanceToCenter = Math.abs(targetData.y - arrowFinalY);

    if (distanceToCenter <= targetData.radius) {
        showFeedbackMessage(true); 
    } else {
        showFeedbackMessage(false); 
    }
}

// 8. دالة عرض رسالة النجاح / الخطأ (باستخدام GSAP)
function showFeedbackMessage(isHit) {
    const messages = isHit ? hitMessages : missMessages;
    const randomIndex = Math.floor(Math.random() * messages.length);
    const message = messages[randomIndex];
    
    hitMessage.textContent = message;
    hitMessage.style.color = isHit ? '#ffcc00' : '#ff4136'; 

    gsap.fromTo(hitMessage, 
        { 
            opacity: 0, 
            scale: 0.5, 
            y: "50%",
            rotation: (Math.random() * 20) - 10 
        }, 
        {
            opacity: 1, 
            scale: 1, 
            y: "0%", 
            rotation: 0,
            duration: 0.3,
            ease: "back.out(1.7)",
            onComplete: () => {
                gsap.to(hitMessage, {
                    opacity: 0,
                    scale: 0.8,
                    delay: 1.5,
                    duration: 0.5
                });
            }
        }
    );
}

// 9. إضافة مستمعي الأحداث
gameContainer.addEventListener('mousemove', aim);
gameContainer.addEventListener('mousedown', draw);
gameContainer.addEventListener('mouseup', fire);

initializeCoords();
