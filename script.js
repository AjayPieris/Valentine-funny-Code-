/* --- GLOBAL STATE --- */
let currentStage = 1;

/* --- BUTTON CHASE & COMEDY (STAGE 1) --- */
const messages = [
    "Are you sure?", "Really sure??", "Think again!", "Last chance!", "Surely not?", 
    "You might regret this!", "Give it another thought!", "Are you absolutely certain?", 
    "This could be a mistake!", "Have a heart!", "Don't be so cold!", "Change of heart?", 
    "Wouldn't you reconsider?", "Is that your final answer?", "You're breaking my heart ;(", 
    "I'm gonna cry...", "Pleeeeease?", "You can't do this to me!", "I'll be so sad...", 
    "I'll tell your mom!", "Don't do it!", "I'm dying inside!", "Why are you like this?", 
    "Am I a joke to you?", "My therapist will hear about this!", "Do you have no soul?", 
    "Even the cat is crying now!", "Fine, but I'll haunt you!", "Just click YES already!", 
    "Resistance is futile!"
];

const taunts = [
    "Too slow!", "Missed me!", "Nice try!", "Can't touch this!", "Nope!", "Slippery!", 
    "Not today!", "You missed!", "Try harder!", "I am speed!", "Catch me if you can!", 
    "Whoops!", "Psych!", "Too fast for you!"
];

const yesTexts = [
    "Yes! Yes! Yes!", "Pick me!", "Finally!", "Do it!", "Click me!", 
    "I'm the one!", "Love is here!", "Yessssssss!", "Best choice!", "Don't hesitate!"
];

const images = [
    "https://media.tenor.com/K2SGD8XbI0AAAAAi/cute-kitty-best-kitty.gif", 
    "https://media.tenor.com/_biw3G9qfG4AAAAi/cat-sad.gif", 
    "https://media.tenor.com/b5R4a6YgC94AAAAi/angry-cat.gif", 
    "https://media.tenor.com/P5dZg1G3y0cAAAAi/shocked-cat.gif", 
    "https://media.tenor.com/l5_u4J0X1e0AAAAi/crying-cat.gif", 
    "https://media.tenor.com/2nZ2b6-pM6AAAAAi/cat-no.gif", 
    "https://media.tenor.com/0f0T0aG_G_AAAAAi/cat-scream.gif"
];

let messageIndex = 0;

/* --- INITIALIZATION --- */
document.addEventListener('DOMContentLoaded', () => {
    // Load voices immediately
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        // Some browsers need this event
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }
    
    // Yes Button Personality
    const yesBtn = document.querySelector('.yes-btn');
    if(yesBtn) {
        yesBtn.addEventListener('mouseover', () => {
            const randomText = yesTexts[Math.floor(Math.random() * yesTexts.length)];
            yesBtn.textContent = randomText;
        });
        yesBtn.addEventListener('mouseout', () => {
            yesBtn.textContent = "Yes";
        });
    }

    // Scroll Contract Logic (Stage 3)
    const scrollBox = document.getElementById('contract-scroll');
    const agreeBtn = document.getElementById('agree-btn');
    if(scrollBox) {
        scrollBox.addEventListener('scroll', () => {
            if (scrollBox.scrollHeight - scrollBox.scrollTop < scrollBox.clientHeight + 10) {
                 // Scrolled to bottom
                 agreeBtn.classList.remove('disabled');
                 agreeBtn.style.pointerEvents = 'auto'; // Enable click
            }
        });
    }
});

/* --- STAGE MANAGEMENT --- */
function nextStage(stageNum) {
    // Hide all stages
    document.querySelectorAll('.stage').forEach(el => el.classList.add('hidden'));
    
    // Show requested stage
    const nextEl = document.getElementById(stageNum === 10 ? 'success-content' : `stage${stageNum}`);
    if(nextEl) nextEl.classList.remove('hidden');

    currentStage = stageNum;

    if(stageNum === 4) {
        initGame(); 
    } else if(stageNum === 6) {
        initComedyClub();
    } else if(stageNum === 7) {
        initWhackAFlag();
    } else if(stageNum === 8) {
        initBossFight();
    } else if(stageNum === 9) {
        initCaptcha();
    } else if(stageNum === 10) {
        // Final Success
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
        speakMessage("You did it! I love you! Finally!");
    }
}

/* --- STAGE 1: BUTTON CHASE --- */
function moveNoButton() {
    const noBtn = document.querySelector('.no-btn');
    const yesBtn = document.querySelector('.yes-btn');
    const mainImg = document.getElementById('main-img');
    
    // Text & Speech
    const currentMessage = messages[messageIndex];
    noBtn.textContent = currentMessage;
    messageIndex = (messageIndex + 1) % messages.length;
    speakMessage(currentMessage);
    
    // Shake & Float
    shakeScreen();
    if (Math.random() > 0.3) {
        createFloatingText(taunts[Math.floor(Math.random() * taunts.length)]);
    } else {
        createFloatingText("WHY?");
    }
    
    // Image Change
    mainImg.src = images[Math.floor(Math.random() * images.length)];

    // Resize Yes
    const currentSize = parseFloat(window.getComputedStyle(yesBtn).fontSize);
    yesBtn.style.fontSize = `${currentSize * 1.5}px`; 
    
    // Move
    const maxX = window.innerWidth - noBtn.offsetWidth;
    const maxY = window.innerHeight - noBtn.offsetHeight;
    noBtn.style.position = 'absolute';
    noBtn.style.left = `${Math.random() * maxX}px`;
    noBtn.style.top = `${Math.random() * maxY}px`;
}

/* --- STAGE 2: QUIZ --- */
function nextQuestion(qNum) {
    if(qNum === 1) {
        const quizContainer = document.querySelector('.quiz-container');
        quizContainer.innerHTML = `
            <p>Question 2: Type "No" if you hate me.</p>
            <input type="text" id="love-input" placeholder="Type here..." oninput="checkInput()">
            <p id="feedback" style="color:red; height: 20px;"></p>
            <button class="btn yes-btn hidden" id="q2-next" onclick="nextStage(3)">Next</button>
        `;
    }
}

function checkInput() {
    const input = document.getElementById('love-input');
    const btn = document.getElementById('q2-next');
    
    if (input.value.toLowerCase().includes('n') || input.value.toLowerCase().includes('o')) {
        input.value = "I love you so much! ❤️";
        speakMessage("Aww, I knew it!");
    }

    if(input.value.length > 5) {
        btn.classList.remove('hidden');
    }
}

/* --- STAGE 4: MINIGAME --- */
let gameLoop;
let playerY = 0;
let velocity = 0;
let score = 0;
const gravity = 0.5;
const jump = -8;
let obstacles = [];
let gameActive = false;

function initGame() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    playerY = canvas.height / 2;
    velocity = 0;
    score = 0;
    obstacles = []; 
    gameActive = true;
    
    // Create hearts
    setInterval(() => {
        if(gameActive) {
            obstacles.push({ x: 320, y: Math.random() * 200 + 50, gathered: false });
        }
    }, 1500);

    function update() {
        if(!gameActive) return;

        ctx.fillStyle = "#ffe6e6";
        ctx.fillRect(0, 0, 320, 320);

        velocity += gravity;
        playerY += velocity;
        
        if(playerY > 300) { playerY = 300; velocity = 0; }
        if(playerY < 0) { playerY = 0; velocity = 0; }

        ctx.fillStyle = "black";
        ctx.font = "20px Arial";
        ctx.fillText("🐱", 50, playerY);

        for(let i = 0; i < obstacles.length; i++) {
            let obs = obstacles[i];
            obs.x -= 3;
            
            if(!obs.gathered) {
                ctx.fillText("❤️", obs.x, obs.y);
                
                if(Math.abs(50 - obs.x) < 20 && Math.abs(playerY - obs.y) < 20) {
                    obs.gathered = true;
                    score++;
                    ctx.fillStyle = "gold";
                    ctx.fillText("+1", obs.x, obs.y - 20);
                    document.getElementById('score').innerText = `Score: ${score}/10`;
                    speakMessage("Got it!"); 
                    
                    if(score >= 10) {
                        gameActive = false;
                        nextStage(5); // Go to Stage 5
                    }
                }
            }
        }
        requestAnimationFrame(update);
    }
    update();

    canvas.addEventListener('mousedown', () => velocity = jump);
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); velocity = jump; });
}

/* --- STAGE 5: VAULT HEIST --- */
let vaultInput = "";
const correctCode = "1234"; 

function enterDigit(digit) {
    if(vaultInput.length < 4) {
        vaultInput += digit;
        updateVaultDisplay();
    }
}

function clearVault() {
    vaultInput = "";
    updateVaultDisplay();
    document.body.classList.remove('siren-flash');
}

function updateVaultDisplay() {
    const display = document.getElementById('vault-display');
    if(display) display.innerText = vaultInput.padEnd(4, '-');
}

function submitVault() {
    if(vaultInput === correctCode) {
        speakMessage("Access Granted.");
        nextStage(6); // Success -> Go to Stage 6
    } else {
        speakMessage("INTRUDER ALERT! INTRUDER ALERT!");
        vaultInput = "";
        updateVaultDisplay();
        triggerAlarm();
    }
}

function triggerAlarm() {
    document.body.classList.add('siren-flash');
    shakeScreen();
    // Stop alarm after 2 seconds
    setTimeout(() => {
        document.body.classList.remove('siren-flash');
    }, 2000);
}

/* --- STAGE 6: COMEDY CLUB --- */
let laughterMeter = 0;
const dadJokes = [
    "Why can't you trust an atom? Because they make up everything!",
    "I'm afraid for the calendar. Its days are numbered.",
    "My wife said I should do lunges to stay in shape. That would be a big step forward.",
    "Why do fathers take an extra pair of socks when they go golfing? In case they get a hole in one!",
    "Singing in the shower is fun until you get soap in your mouth. Then it's a soap opera.",
    "What do a tick and the Eiffel Tower have in common? They're both Paris sites.",
    "What do you call a fish wearing a bowtie? Sofishticated.",
    "How do you follow Will Smith in the snow? You follow the fresh prints.",
];

function initComedyClub() {
    laughterMeter = 0;
    updateMeter();
    tellJoke();
    setInterval(() => {
        if(currentStage === 6 && laughterMeter > 0) {
            laughterMeter -= 5;
            if(laughterMeter < 0) laughterMeter = 0;
            updateMeter();
        }
    }, 1000);
}

function tellJoke() {
    if(currentStage !== 6) return;
    const joke = dadJokes[Math.floor(Math.random() * dadJokes.length)];
    document.getElementById('joke-display').innerText = joke;
    speakMessage(joke);
    setTimeout(tellJoke, 8000); 
}

function laugh() {
    if(currentStage === 6) {
        laughterMeter += 15;
        if(laughterMeter > 100) laughterMeter = 100;
        updateMeter();
        
        if(laughterMeter === 100) {
            speakMessage("Wow, great audience! You may pass!");
            nextStage(7);
        }
    }
}

function updateMeter() {
    const bar = document.getElementById('laughter-meter');
    const txt = document.getElementById('laughter-percent');
    if(bar) bar.style.width = `${laughterMeter}%`;
    if(txt) txt.innerText = `${laughterMeter}%`;
}

/* --- STAGE 7: WHACK-A-RED-FLAG --- */
let flagScore = 0;
let whackGameLoop;

function initWhackAFlag() {
    flagScore = 0;
    const grid = document.getElementById('flag-grid');
    grid.innerHTML = '';
    
    // Create holes
    for(let i=0; i<9; i++) {
        const hole = document.createElement('div');
        hole.className = 'grid-hole';
        hole.id = `hole-${i}`;
        hole.innerHTML = '<div class="mole"></div>'; // Mole container
        grid.appendChild(hole);
        
        // Click listener
        hole.addEventListener('click', () => whack(i));
    }
    
    // Start spawning
    whackGameLoop = setInterval(spawnFlag, 800);
}

function spawnFlag() {
    if(currentStage !== 7) {
        clearInterval(whackGameLoop);
        return;
    }
    
    const holes = document.querySelectorAll('.grid-hole');
    const randomHoleIndex = Math.floor(Math.random() * holes.length);
    const hole = holes[randomHoleIndex];
    const mole = hole.querySelector('.mole');
    
    if(!mole.classList.contains('up')) {
        const isRedFlag = Math.random() > 0.3; // 70% chance of red flag
        mole.innerText = isRedFlag ? "🚩" : "💚";
        mole.dataset.type = isRedFlag ? "red" : "green";
        
        mole.classList.add('up');
        
        setTimeout(() => {
            mole.classList.remove('up');
        }, 700);
    }
}

function whack(index) {
    const hole = document.getElementById(`hole-${index}`);
    const mole = hole.querySelector('.mole');
    
    if(mole.classList.contains('up')) {
        mole.classList.remove('up');
        const type = mole.dataset.type;
        
        if(type === "red") {
            flagScore++;
            createFloatingText("WHACK!");
            speakMessage("Nice!");
        } else {
            flagScore--;
            createFloatingText("OOPS!");
            speakMessage("That's a green flag!");
            shakeScreen();
        }
        
        document.getElementById('flag-score').innerText = flagScore;
        
        if(flagScore >= 10) {
            clearInterval(whackGameLoop);
            nextStage(8);
        }
    }
}

/* --- STAGE 8: BOSS FIGHT --- */
let bossHealth = 100;
let bossRegenInterval;

function initBossFight() {
    bossHealth = 100;
    updateBossHealth();
    speakMessage("I AM THE COMMITMENT MONSTER. YOU SHALL NOT PASS!");
    
    // Boss Regens health
    bossRegenInterval = setInterval(() => {
        if(currentStage === 8 && bossHealth < 100 && bossHealth > 0) {
            bossHealth += 2;
            updateBossHealth();
        }
    }, 500);
}

function hitBoss() {
    if(currentStage === 8) {
        bossHealth -= 5;
        updateBossHealth();
        createFloatingText("POW!");
        shakeScreen();
        
        // Move boss randomly
        const boss = document.getElementById('boss');
        boss.style.transform = `translate(${Math.random()*50 - 25}px, ${Math.random()*50 - 25}px)`;
        
        if(bossHealth <= 0) {
            clearInterval(bossRegenInterval);
            speakMessage("NOOOOO! I AM DEFEATED!");
            nextStage(9);
        }
    }
}

function updateBossHealth() {
    const bar = document.getElementById('boss-health');
    if(bar) bar.style.width = `${bossHealth}%`;
}


/* --- STAGE 9: CAPTCHA --- */
function initCaptcha() {
    const grid = document.getElementById('captcha-grid');
    grid.innerHTML = '';
    
    // Using emojis as "images" - all cute things with NO reason to say no
    const cuteThings = [
        "🐶", "🐱", "❤️", 
        "🌹", "🎁", "☀️",
        "🍕", "🎂", "🌈"
    ];
    
    cuteThings.forEach(emoji => {
        const box = document.createElement('div');
        box.className = 'captcha-img';
        box.innerText = emoji;
        box.style.fontSize = '3rem';
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'center';
        box.style.background = '#f0f0f0';
        box.onclick = function() {
            this.classList.toggle('selected');
        };
        grid.appendChild(box);
    });
    
    // Show hidden button after 5 seconds of struggle
    setTimeout(() => {
        document.getElementById('skip-captcha-btn').classList.remove('hidden');
    }, 5000);
}

function verifyCaptcha() {
    speakMessage("Incorrect. Please try again.");
    shakeScreen();
    // Shake images
    document.querySelectorAll('.captcha-img').forEach(img => {
        img.classList.add('shake');
        setTimeout(() => img.classList.remove('shake'), 500);
    });
}


/* --- UTILS & AUDIO --- */
function speakMessage(text) {
    if ('speechSynthesis' in window) {
        // IMMEDIATELY cancel everything to prevent queue buildup
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // LOW PITCH WOMAN Settings
        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find(voice => 
            voice.name.includes('Google US English') || 
            voice.name.includes('Zira') ||       
            voice.name.includes('Samantha') ||   
            voice.name.includes('Victoria') ||   
            voice.name.includes('Female')
        );
        
        if (femaleVoice) {
            utterance.voice = femaleVoice;
        }

        // USER CHOICE: Pitch 6 (1.6) - Child Voice
        // High pitch but readable
        utterance.pitch = 1.6; 
        utterance.rate = 0.9; 
        utterance.volume = 1.0;
        
        // Speak IMMEDIATELY without delay
        window.speechSynthesis.speak(utterance);
    }
}

function shakeScreen() {
    document.body.classList.remove('shake-screen');
    void document.body.offsetWidth; 
    document.body.classList.add('shake-screen');
}

function createFloatingText(textStr) {
    const text = document.createElement('div');
    text.classList.add('floating-text');
    text.innerText = textStr;
    const x = Math.random() * (window.innerWidth - 100);
    const y = Math.random() * (window.innerHeight - 50);
    text.style.left = `${x}px`;
    text.style.top = `${y}px`;
    const size = Math.floor(Math.random() * 40) + 20; 
    text.style.fontSize = `${size}px`;
    const rot = Math.floor(Math.random() * 60) - 30;
    text.style.transform = `rotate(${rot}deg)`;
    document.body.appendChild(text);
    setTimeout(() => text.remove(), 3000);
}
