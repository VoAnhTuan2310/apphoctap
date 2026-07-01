/* ==========================================================================
   QUIZ & FLASHCARDS WORKSPACE ENGINE (quiz.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { saveQuizResult, addXP } from "../storage.js";
import { navigateTo } from "../app.js";

/**
 * Main render function for Quiz & Flashcards workspace
 */
export async function renderQuiz(container, subjectId, topicId, mode) {
    // Show spinner
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        const [subjects, topics] = await Promise.all([
            apiService.getSubjects(),
            apiService.getTopics(subjectId)
        ]);

        const subject = subjects.find(s => s.id === subjectId);
        const topic = topics.find(t => t.id === topicId);

        if (!subject || !topic) {
            container.innerHTML = `<div class="container"><h2>Dữ liệu lỗi hoặc không tìm thấy.</h2></div>`;
            return;
        }

        if (mode === "flashcards") {
            const flashcards = await apiService.getFlashcards(topicId);
            initFlashcardWorkspace(container, subject, topic, flashcards);
        } else {
            const quizzes = await apiService.getQuizzes(topicId);
            initQuizWorkspace(container, subject, topic, quizzes, mode);
        }
    } catch (err) {
        console.error("Lỗi khởi tạo bài làm:", err);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Lỗi tải dữ liệu đề thi.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-err-back">Quay lại</button>
            </div>
        `;
        document.getElementById("btn-err-back").addEventListener("click", () => navigateTo("subject", { subjectId }));
    }
}

/* ==========================================================================
   A. FLASHCARDS WORKSPACE LOGIC
   ========================================================================== */
function initFlashcardWorkspace(container, subject, topic, cards) {
    let currentIndex = 0;
    
    if (cards.length === 0) {
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Chủ đề này chưa có thẻ nhớ Flashcard.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-fc-err-back">Quay lại</button>
            </div>
        `;
        document.getElementById("btn-fc-err-back").addEventListener("click", () => navigateTo("subject", { subjectId: subject.id }));
        return;
    }

    function renderCardState() {
        const card = cards[currentIndex];
        const progressPercent = Math.round(((currentIndex + 1) / cards.length) * 100);
        
        container.innerHTML = `
            <div class="container" style="max-width: 800px; margin: 0 auto;">
                <!-- Workspace Header -->
                <div class="workspace-header">
                    <div>
                        <span style="font-size: 13px; color: ${subject.color}; font-weight: 700; text-transform: uppercase;">
                            <i class="fa-solid ${subject.icon}"></i> ${subject.title} &raquo; Flashcards
                        </span>
                        <h2 style="font-size: 18px; margin-top: 4px;">${topic.title}</h2>
                    </div>
                    <button class="btn-back" id="btn-quiz-exit" title="Thoát chế độ học">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <!-- Progress bar -->
                <div style="margin-bottom: 24px;">
                    <div class="progress-info">
                        <span>Đã xem: ${currentIndex + 1} / ${cards.length} thẻ</span>
                        <span>${progressPercent}%</span>
                    </div>
                    <div class="progress-track" style="height: 4px;">
                        <div class="progress-bar" style="width: ${progressPercent}%; background: ${subject.color}"></div>
                    </div>
                </div>

                <!-- 3D Flashcard Container -->
                <div class="flashcard-container">
                    <div class="flashcard-wrapper" id="flashcard-box">
                        <!-- FRONT SIDE -->
                        <div class="flashcard-side flashcard-front">
                            <div class="card-title">${card.front}</div>
                            ${card.pinyin ? `<div class="card-pinyin">[ ${card.pinyin} ]</div>` : ''}
                            <div class="flashcard-tip">
                                <i class="fa-solid fa-arrow-pointer"></i> Bấm vào thẻ để xem nghĩa giải thích
                            </div>
                        </div>
                        
                        <!-- BACK SIDE -->
                        <div class="flashcard-side flashcard-back" style="background: linear-gradient(135deg, ${subject.color}, hsl(250, 85%, 35%));">
                            <div class="card-meaning">${card.back}</div>
                            ${card.example ? `<div class="card-example"><strong>Ví dụ:</strong> ${card.example}</div>` : ''}
                            <div class="flashcard-tip">
                                <i class="fa-solid fa-arrow-pointer"></i> Bấm để quay lại mặt trước
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Navigation Controls -->
                <div class="flashcard-controls">
                    <button class="btn-action" id="btn-card-prev" ${currentIndex === 0 ? 'disabled' : ''}>
                        <i class="fa-solid fa-chevron-left"></i> Trước
                    </button>
                    
                    <button class="btn-action btn-action-primary" id="btn-card-mastered" style="background: ${subject.color};">
                        Đã thuộc (+5 XP)
                    </button>
                    
                    <button class="btn-action" id="btn-card-next">
                        ${currentIndex === cards.length - 1 ? 'Hoàn thành <i class="fa-solid fa-check"></i>' : 'Tiếp theo <i class="fa-solid fa-chevron-right"></i>'}
                    </button>
                </div>
            </div>
        `;

        setupCardEvents();
    }

    function setupCardEvents() {
        const box = document.getElementById("flashcard-box");
        const btnPrev = document.getElementById("btn-card-prev");
        const btnNext = document.getElementById("btn-card-next");
        const btnMastered = document.getElementById("btn-card-mastered");
        const btnExit = document.getElementById("btn-quiz-exit");

        // Flip animation
        box.addEventListener("click", () => {
            box.classList.toggle("flipped");
        });

        // Prev Card
        btnPrev.addEventListener("click", () => {
            if (currentIndex > 0) {
                currentIndex--;
                renderCardState();
            }
        });

        // Next Card or Finish
        btnNext.addEventListener("click", async () => {
            if (currentIndex < cards.length - 1) {
                currentIndex++;
                renderCardState();
            } else {
                // Completed!
                await addXP(10); // Award completion XP on server
                showModal({
                    title: "Tuyệt vời!",
                    body: "Bạn đã xem hết các thẻ flashcard của chủ đề này và được nhận thêm +10 XP!",
                    confirmText: "Quay lại môn học",
                    cancelText: "Học lại",
                    onConfirm: () => navigateTo("subject", { subjectId: subject.id }),
                    onCancel: () => {
                        currentIndex = 0;
                        renderCardState();
                    }
                });
            }
        });

        // Award master XP
        btnMastered.addEventListener("click", async (e) => {
            e.stopPropagation(); // Don't flip card when clicking button
            await addXP(5);
            
            // Show dynamic animation badge floating up
            const badge = document.createElement("div");
            badge.className = "floating-xp-badge";
            badge.innerHTML = "+5 XP";
            badge.style.position = "absolute";
            badge.style.left = `${btnMastered.offsetLeft + 40}px`;
            badge.style.top = `${btnMastered.offsetTop - 30}px`;
            badge.style.color = "var(--warning)";
            badge.style.fontWeight = "bold";
            btnMastered.parentNode.appendChild(badge);
            
            // Automatically remove badge after animation
            setTimeout(() => badge.remove(), 1000);

            // Go to next card automatically after brief delay if not last
            setTimeout(() => {
                if (currentIndex < cards.length - 1) {
                    currentIndex++;
                    renderCardState();
                } else {
                    navigateTo("subject", { subjectId: subject.id });
                }
            }, 600);
        });

        // Exit Confirm
        btnExit.addEventListener("click", () => {
            navigateTo("subject", { subjectId: subject.id });
        });
    }

    renderCardState();
}

/* ==========================================================================
   B. QUIZ WORKSPACE LOGIC (PRACTICE & EXAM MODES)
   ========================================================================== */
function initQuizWorkspace(container, subject, topic, questions, mode) {
    let currentIndex = 0;
    
    // Track user answers
    const userAnswers = new Array(questions.length).fill(-1);
    const practiceAnswered = new Array(questions.length).fill(false);

    // Timer details for Mock Exam
    let timeRemaining = questions.length * 60; // 60s per question
    let timerInterval = null;

    if (questions.length === 0) {
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Chủ đề này chưa có câu hỏi trắc nghiệm.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-qz-err-back">Quay lại</button>
            </div>
        `;
        document.getElementById("btn-qz-err-back").addEventListener("click", () => navigateTo("subject", { subjectId: subject.id }));
        return;
    }

    if (mode === "exam") {
        startTimer();
    }

    function startTimer() {
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();
            
            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                submitQuiz(true);
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const timerEl = document.getElementById("quiz-timer-span");
        if (!timerEl) return;
        
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        const timerBadge = document.getElementById("quiz-timer-badge");
        if (timeRemaining <= 30 && timerBadge) {
            timerBadge.classList.add("urgent");
        }
    }

    function renderQuizState() {
        const q = questions[currentIndex];
        const totalQ = questions.length;
        const answeredCount = userAnswers.filter(ans => ans !== -1).length;
        const progressPercent = Math.round((answeredCount / totalQ) * 100);

        container.innerHTML = `
            <div class="container">
                <!-- Header -->
                <div class="workspace-header">
                    <div>
                        <span style="font-size: 13px; color: ${subject.color}; font-weight: 700; text-transform: uppercase;">
                            <i class="fa-solid ${subject.icon}"></i> ${subject.title} &raquo; ${mode === 'exam' ? 'Thi thử' : 'Luyện tập'}
                        </span>
                        <h2 style="font-size: 18px; margin-top: 4px;">${topic.title}</h2>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 16px;">
                        ${mode === 'exam' ? `
                            <div class="quiz-timer" id="quiz-timer-badge">
                                <i class="fa-solid fa-hourglass-half"></i>
                                <span id="quiz-timer-span">--:--</span>
                            </div>
                        ` : ''}
                        <button class="btn-back" id="btn-quiz-exit" title="Thoát bài làm">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                </div>

                <!-- Layout Split -->
                <div class="workspace-layout">
                    <!-- Main Quiz card -->
                    <div class="workspace-main">
                        <div class="question-meta">Câu hỏi ${currentIndex + 1} / ${totalQ}</div>
                        <div class="question-text">${q.question}</div>
                        
                        <div class="options-grid">
                            ${q.options.map((opt, idx) => {
                                let optionClass = "option-btn";
                                const prefix = String.fromCharCode(65 + idx);
                                
                                if (mode === "practice") {
                                    const isFrozen = practiceAnswered[currentIndex];
                                    if (isFrozen) {
                                        optionClass += " disabled";
                                        if (idx === q.answer) {
                                            optionClass += " correct";
                                        } else if (idx === userAnswers[currentIndex]) {
                                            optionClass += " incorrect";
                                        }
                                    } else {
                                        if (idx === userAnswers[currentIndex]) {
                                            optionClass += " selected";
                                        }
                                    }
                                } else {
                                    if (idx === userAnswers[currentIndex]) {
                                        optionClass += " selected";
                                    }
                                }
                                
                                return `
                                    <button class="${optionClass}" data-option-index="${idx}">
                                        <span class="option-prefix">${prefix}</span>
                                        <span class="option-val">${opt}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        <!-- Explanation Block (Practice mode only) -->
                        ${mode === 'practice' && practiceAnswered[currentIndex] ? `
                            <div class="explanation-box">
                                <div class="explanation-title">
                                    <i class="fa-solid fa-circle-info"></i> Giải thích chi tiết
                                </div>
                                <p style="font-size: 14px; color: var(--text-primary);">${q.explanation}</p>
                            </div>
                        ` : ''}

                        <!-- Navigator actions -->
                        <div class="quiz-nav-actions">
                            <button class="btn-action" id="btn-quiz-prev" ${currentIndex === 0 ? 'disabled' : ''}>
                                <i class="fa-solid fa-arrow-left"></i> Câu trước
                            </button>
                            
                            <button class="btn-action btn-action-primary" id="btn-quiz-next">
                                ${currentIndex === totalQ - 1 ? 'Nộp bài <i class="fa-solid fa-paper-plane"></i>' : 'Câu tiếp <i class="fa-solid fa-arrow-right"></i>'}
                            </button>
                        </div>
                    </div>

                    <!-- Sidebar Grid -->
                    <div class="workspace-sidebar">
                        <div class="sidebar-title">Bảng câu hỏi</div>
                        
                        <div class="question-nav-grid">
                            ${questions.map((_, idx) => {
                                let btnClass = "q-nav-btn";
                                if (idx === currentIndex) btnClass += " active";
                                
                                if (mode === "practice") {
                                    if (practiceAnswered[idx]) {
                                        const correct = userAnswers[idx] === questions[idx].answer;
                                        btnClass += correct ? " correct" : " incorrect";
                                    }
                                } else {
                                    if (userAnswers[idx] !== -1) btnClass += " answered";
                                }
                                
                                return `<button class="${btnClass}" data-goto-index="${idx}">${idx + 1}</button>`;
                            }).join('')}
                        </div>

                        <div style="border-top: 1px solid var(--border-color); padding-top: 16px; margin-top: 16px;">
                            <div class="progress-info" style="margin-bottom: 6px;">
                                <span>Hoàn thành: ${answeredCount} / ${totalQ}</span>
                                <span>${progressPercent}%</span>
                            </div>
                            <div class="progress-track" style="height: 4px;">
                                <div class="progress-bar" style="width: ${progressPercent}%; background: ${subject.color}"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (mode === "exam") {
            updateTimerDisplay();
        }

        setupQuizEvents();
    }

    function setupQuizEvents() {
        const optionBtns = container.querySelectorAll(".option-btn");
        const btnPrev = document.getElementById("btn-quiz-prev");
        const btnNext = document.getElementById("btn-quiz-next");
        const btnExit = document.getElementById("btn-quiz-exit");
        const navBtns = container.querySelectorAll(".q-nav-btn");

        optionBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const optIdx = parseInt(btn.getAttribute("data-option-index"));
                
                if (mode === "practice") {
                    if (practiceAnswered[currentIndex]) return;
                    
                    userAnswers[currentIndex] = optIdx;
                    practiceAnswered[currentIndex] = true;
                    renderQuizState();
                } else {
                    userAnswers[currentIndex] = optIdx;
                    optionBtns.forEach(b => b.classList.remove("selected"));
                    btn.classList.add("selected");
                    
                    const sidebarBtn = container.querySelector(`.q-nav-btn[data-goto-index="${currentIndex}"]`);
                    if (sidebarBtn) sidebarBtn.classList.add("answered");
                }
            });
        });

        btnPrev.addEventListener("click", () => {
            if (currentIndex > 0) {
                currentIndex--;
                renderQuizState();
            }
        });

        btnNext.addEventListener("click", () => {
            if (currentIndex < questions.length - 1) {
                currentIndex++;
                renderQuizState();
            } else {
                submitQuiz();
            }
        });

        navBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const idx = parseInt(btn.getAttribute("data-goto-index"));
                currentIndex = idx;
                renderQuizState();
            });
        });

        btnExit.addEventListener("click", () => {
            showModal({
                title: "Xác nhận thoát?",
                body: "Bạn đang làm dở bài thi/luyện tập. Nếu thoát bây giờ, toàn bộ kết quả chưa nộp sẽ bị mất.",
                confirmText: "Thoát và Hủy",
                cancelText: "Làm tiếp",
                onConfirm: () => {
                    if (timerInterval) clearInterval(timerInterval);
                    navigateTo("subject", { subjectId: subject.id });
                }
            });
        });
    }

    function submitQuiz(isTimeOut = false) {
        if (timerInterval) clearInterval(timerInterval);

        async function processSubmission() {
            let correctCount = 0;
            questions.forEach((q, idx) => {
                if (userAnswers[idx] === q.answer) correctCount++;
            });

            const quizRecord = {
                subjectId: subject.id,
                subjectTitle: subject.title,
                topicId: topic.id,
                topicTitle: topic.title,
                mode: mode,
                correctCount: correctCount,
                totalCount: questions.length,
                timeSpent: (questions.length * 60) - timeRemaining,
                userAnswers: userAnswers,
                questions: questions
            };

            // Save via asynchronous API
            const resultData = await saveQuizResult(quizRecord);
            
            navigateTo("result", { 
                quizRecord: resultData.record, 
                awardedXP: resultData.awardedXP 
            });
        }

        if (isTimeOut) {
            showModal({
                title: "Hết giờ làm bài!",
                body: "Thời gian làm bài thi thử đã kết thúc. Ứng dụng sẽ tự động nộp bài của bạn.",
                confirmText: "Xem kết quả",
                cancelText: "",
                onConfirm: processSubmission
            });
        } else {
            const unanswered = userAnswers.filter(ans => ans === -1).length;
            let confirmMsg = "Bạn có chắc chắn muốn nộp bài làm?";
            if (unanswered > 0) {
                confirmMsg = `Bạn vẫn còn ${unanswered} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài?`;
            }

            showModal({
                title: "Nộp bài thi",
                body: confirmMsg,
                confirmText: "Nộp bài",
                cancelText: "Làm tiếp",
                onConfirm: processSubmission
            });
        }
    }

    renderQuizState();
}

/* ==========================================================================
   C. GENERIC MODAL UTILITY
   ========================================================================== */
export function showModal({ title, body, confirmText, cancelText, onConfirm, onCancel }) {
    const modalDiv = document.createElement("div");
    modalDiv.className = "modal-overlay";
    
    modalDiv.innerHTML = `
        <div class="modal-content">
            <h3>${title}</h3>
            <p>${body}</p>
            <div class="modal-buttons">
                ${cancelText ? `<button class="btn-action" id="modal-cancel-btn">${cancelText}</button>` : ''}
                <button class="btn-action btn-action-primary" id="modal-confirm-btn">${confirmText}</button>
            </div>
        </div>
    `;

    document.body.appendChild(modalDiv);

    const btnConfirm = modalDiv.querySelector("#modal-confirm-btn");
    const btnCancel = modalDiv.querySelector("#modal-cancel-btn");

    btnConfirm.addEventListener("click", () => {
        modalDiv.remove();
        if (onConfirm) onConfirm();
    });

    if (btnCancel) {
        btnCancel.addEventListener("click", () => {
            modalDiv.remove();
            if (onCancel) onCancel();
        });
    }
}
