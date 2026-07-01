/* ==========================================================================
   RESULT & REVIEW COMPONENT (result.js)
   ========================================================================== */

import { navigateTo } from "../app.js";

/**
 * Render the Quiz results and detailed review
 * @param {HTMLElement} container 
 * @param {object} record - Saved quiz record
 * @param {number} awardedXP - Total XP awarded for this attempt
 */
export function renderResult(container, record, awardedXP) {
    const totalQ = record.totalCount;
    const correctQ = record.correctCount;
    const accuracy = Math.round((correctQ / totalQ) * 100);
    
    // Convert time spent to mm:ss
    const minutes = Math.floor(record.timeSpent / 60);
    const seconds = record.timeSpent % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    // SVG dashoffset animation value (Circumference of r=70 is ~440)
    const strokeDashoffset = 440 - (440 * accuracy) / 100;

    let html = `
        <div class="container" style="max-width: 900px; margin: 0 auto;">
            <div class="result-container">
                <div class="result-header">
                    <h2>Kết quả luyện đề</h2>
                    <p>${record.subjectTitle} &raquo; ${record.topicTitle}</p>
                </div>

                <!-- Animated SVG Score Widget -->
                <div class="score-widget">
                    <svg class="score-svg" viewBox="0 0 160 160">
                        <circle class="score-svg-bg" cx="80" cy="80" r="70"></circle>
                        <circle class="score-svg-progress" cx="80" cy="80" r="70" 
                                style="stroke-dashoffset: 440;" id="score-circle-anim"></circle>
                    </svg>
                    <div class="score-text">
                        <span class="score-number">${correctQ}/${totalQ}</span>
                        <span class="score-label">${accuracy}% đúng</span>
                    </div>
                </div>

                <!-- Congratulations alert -->
                <div style="margin-bottom: 24px;">
                    <div style="font-weight: 700; font-size: 18px; color: var(--success); margin-bottom: 6px;">
                        ${accuracy >= 80 ? 'Xuất sắc! 🎉' : accuracy >= 50 ? 'Khá tốt! 👍' : 'Cố gắng lên! 💪'}
                    </div>
                    <div class="stat-badge" style="display: inline-flex; background: var(--primary-light); color: var(--primary); border: none; font-weight:700;">
                        <i class="fa-solid fa-circle-up"></i> Bạn đã nhận được +${awardedXP} XP
                    </div>
                </div>

                <!-- Stats breakdown grid -->
                <div class="stats-grid">
                    <div class="stat-item">
                        <div class="stat-val">${timeString}</div>
                        <div class="stat-lbl">Thời gian làm bài</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-val">${accuracy}%</div>
                        <div class="stat-lbl">Tỉ lệ chính xác</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-val">${record.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}</div>
                        <div class="stat-lbl">Chế độ làm</div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="result-actions">
                    <button class="btn-action" id="btn-result-retry">
                        <i class="fa-solid fa-arrows-rotate"></i> Luyện lại
                    </button>
                    <button class="btn-action btn-action-primary" id="btn-result-subject">
                        Quay lại môn học
                    </button>
                </div>
            </div>

            <!-- Detailed Review Section -->
            <div class="review-section">
                <div class="section-title">
                    <i class="fa-solid fa-square-poll-vertical text-purple"></i>
                    <h2>Xem lại bài làm & Giải thích</h2>
                </div>

                <div class="review-list">
                    ${record.questions.map((q, qIdx) => {
                        const userAns = record.userAnswers[qIdx];
                        const isCorrect = userAns === q.answer;
                        
                        return `
                            <div class="review-item">
                                <div class="review-item-header">
                                    <span style="font-weight: 700; font-size: 15px; color: var(--text-primary);">
                                        Câu hỏi ${qIdx + 1}:
                                    </span>
                                    <span class="review-status-badge ${isCorrect ? 'badge-correct' : 'badge-incorrect'}">
                                        <i class="fa-solid ${isCorrect ? 'fa-check' : 'fa-xmark'}"></i>
                                        ${isCorrect ? 'Đúng' : 'Sai'}
                                    </span>
                                </div>
                                
                                <p style="font-size: 16px; font-weight: 600; margin-bottom: 16px; color: var(--text-primary);">
                                    ${q.question}
                                </p>
                                
                                <div class="options-grid" style="pointer-events: none;">
                                    ${q.options.map((opt, optIdx) => {
                                        let optClass = "option-btn disabled";
                                        const prefix = String.fromCharCode(65 + optIdx);
                                        
                                        if (optIdx === q.answer) {
                                            optClass += " correct";
                                        } else if (optIdx === userAns) {
                                            optClass += " incorrect";
                                        }
                                        
                                        return `
                                            <div class="${optClass}">
                                                <span class="option-prefix">${prefix}</span>
                                                <span>${opt}</span>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>

                                <div class="explanation-box" style="margin-top: 16px;">
                                    <div class="explanation-title" style="font-size: 13px;">
                                        <i class="fa-solid fa-circle-info"></i> Lời giải chi tiết
                                    </div>
                                    <p style="font-size: 14px; color: var(--text-primary); margin: 0;">${q.explanation}</p>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Trigger circular progress bar animation after drawing
    setTimeout(() => {
        const animCircle = document.getElementById("score-circle-anim");
        if (animCircle) {
            animCircle.style.strokeDashoffset = strokeDashoffset;
        }
    }, 100);

    // Event listeners
    document.getElementById("btn-result-retry").addEventListener("click", () => {
        navigateTo("quiz", {
            subjectId: record.subjectId,
            topicId: record.topicId,
            mode: record.mode
        });
    });

    document.getElementById("btn-result-subject").addEventListener("click", () => {
        navigateTo("subject", { subjectId: record.subjectId });
    });
}
