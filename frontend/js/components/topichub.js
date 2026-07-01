/* ==========================================================================
   TOPIC HUB / VOCABULARY LIST COMPONENT (topichub.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { navigateTo } from "../app.js";

/**
 * Render the Topic Hub showing actions at the top and a vertical table of vocabulary flashcards
 * @param {HTMLElement} container 
 * @param {object} params { topicId, parentTopicId, subjectId }
 */
export async function renderTopicHub(container, { topicId, parentTopicId, subjectId }) {
    // Show loading spinner
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        // Fetch subtopic details, its flashcards, and quizzes in parallel
        const [subtopics, flashcards, quizzes, lessons] = await Promise.all([
            apiService.getSubtopics(parentTopicId),
            apiService.getFlashcards(topicId),
            apiService.getQuizzes(topicId).catch(() => []),
            apiService.getLessons(topicId).catch(() => [])
        ]);

        const currentSubtopic = subtopics.find(s => s.id === topicId);
        const topicTitle = currentSubtopic ? currentSubtopic.title : "Tổng quan học tập";
        const hasLessons = lessons.length > 0;
        const hasFlashcards = flashcards.length > 0;
        const hasQuizzes = quizzes.length > 0;

        let html = `
            <div class="container" style="max-width: 950px; margin: 0 auto; animation: fadeIn var(--transition-normal);">
                <!-- Header Banner -->
                <div class="subject-banner glowing-card shining-border" style="border-left: 8px solid var(--primary); padding: 22px 28px; margin-bottom: 24px; border-radius: var(--radius-lg);">
                    <button class="btn-back" id="btn-hub-back" title="Quay lại thư mục" style="margin-right: 16px;">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-size: 26px; color: var(--primary);"><i class="fa-regular fa-file-lines text-purple"></i></span>
                            <h1 style="font-size: 24px; color: var(--text-primary);">${topicTitle}</h1>
                        </div>
                        <p style="color: var(--text-secondary); margin-top: 4px; font-size: 13px;">Hệ thống hóa toàn bộ từ vựng và tài liệu học tập của chủ đề.</p>
                    </div>
                </div>

                <!-- STUDY CONTROLS ACTION PANEL (Actions on top) -->
                <div class="glowing-card" style="padding: 20px 24px; border-radius: var(--radius-lg); margin-bottom: 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; background: rgba(30, 41, 59, 0.4);">
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <h4 style="font-size: 15px; font-weight: 700; color: var(--text-primary);">⚡ Trạm ôn luyện trực tuyến</h4>
                        <p style="font-size: 12px; color: var(--text-secondary);">Chọn một phương thức học tập để bắt đầu rèn luyện phản xạ.</p>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                        ${hasLessons ? `
                            <button class="btn-hub-action" data-mode="lessons"
                                    style="border: 1px solid rgba(139, 92, 246, 0.3); background: rgba(139, 92, 246, 0.08); color: var(--primary); padding: 10px 16px; font-size: 13px; font-weight: 700; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                <i class="fa-solid fa-book-open"></i> Đọc Lý thuyết
                            </button>
                        ` : ''}
                        ${hasFlashcards ? `
                            <button class="btn-hub-action" data-mode="flashcards"
                                    style="border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); padding: 10px 16px; font-size: 13px; font-weight: 700; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                <i class="fa-solid fa-clone text-purple"></i> Học Flashcard
                            </button>
                        ` : ''}
                        ${hasQuizzes ? `
                            <button class="btn-hub-action" data-mode="practice"
                                    style="border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); padding: 10px 16px; font-size: 13px; font-weight: 700; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                <i class="fa-solid fa-pen-ruler text-purple"></i> Luyện tập
                            </button>
                            <button class="btn-hub-action sparkle-btn" data-mode="exam"
                                    style="padding: 10px 18px; font-size: 13px; font-weight: 700; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                <i class="fa-solid fa-graduation-cap"></i> Làm Đề Kiểm tra
                            </button>
                        ` : ''}
                    </div>
                </div>

                <!-- VOCABULARY ROW-BY-ROW TABLE -->
                <div class="glowing-card" style="padding: 24px 30px; border-radius: var(--radius-lg);">
                    <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-list text-purple"></i>
                        Danh sách từ vựng chi tiết (${flashcards.length} mục)
                    </h3>
                    
                    ${flashcards.length === 0 ? `
                        <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
                            <i class="fa-regular fa-clone" style="font-size: 40px; margin-bottom: 12px; display: block; opacity: 0.5;"></i>
                            Chủ đề này chưa có từ vựng nào. Hãy vào trang Admin để nạp thêm!
                        </div>
                    ` : `
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
                                <thead>
                                    <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-primary);">
                                        <th style="padding: 12px 16px; font-weight: 700; width: 25%;">Từ vựng (Front)</th>
                                        <th style="padding: 12px 16px; font-weight: 700; width: 35%;">Nghĩa dịch (Back)</th>
                                        <th style="padding: 12px 16px; font-weight: 700; width: 40%;">Ví dụ thực tế (Example)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${flashcards.map(fc => `
                                        <tr class="vocab-row" style="border-bottom: 1px solid var(--border-color); transition: all var(--transition-fast);">
                                            <td style="padding: 16px; font-weight: 700; color: var(--primary);">
                                                ${fc.front}
                                                ${fc.pinyin ? `<span style="font-size: 12px; color: var(--text-secondary); display: block; font-weight: 500; margin-top: 4px;">Pinyin: [ ${fc.pinyin} ]</span>` : ''}
                                            </td>
                                            <td style="padding: 16px; color: var(--text-primary); line-height: 1.5; font-weight: 600;">
                                                ${fc.back}
                                            </td>
                                            <td style="padding: 16px; color: var(--text-secondary); font-style: italic; line-height: 1.5;">
                                                ${fc.example || '<span style="color: var(--text-muted);">Không có ví dụ</span>'}
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Back button logic
        document.getElementById("btn-hub-back").addEventListener("click", () => {
            navigateTo("subtopics", { topicId: parentTopicId, subjectId });
        });

        // Action buttons logic
        const actionButtons = container.querySelectorAll(".btn-hub-action");
        actionButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const mode = btn.getAttribute("data-mode");
                if (mode === "lessons") {
                    navigateTo("lessons", { topicId, subjectId });
                } else {
                    navigateTo("quiz", { subjectId, topicId, mode });
                }
            });

            // Hover styling for normal action buttons
            if (!btn.classList.contains("sparkle-btn")) {
                btn.addEventListener("mouseenter", () => {
                    btn.style.transform = "translateY(-2px)";
                    btn.style.borderColor = "var(--primary)";
                });
                btn.addEventListener("mouseleave", () => {
                    btn.style.transform = "translateY(0)";
                    btn.style.borderColor = "var(--border-color)";
                });
            }
        });

        // Add visual hover effects on vocabulary table rows
        const rows = container.querySelectorAll(".vocab-row");
        rows.forEach(row => {
            row.addEventListener("mouseenter", () => {
                row.style.background = "rgba(139, 92, 246, 0.04)";
            });
            row.addEventListener("mouseleave", () => {
                row.style.background = "transparent";
            });
        });

    } catch (err) {
        console.error("Lỗi giao diện tổng quan:", err);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Lỗi tải trang tổng quan học tập.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-hub-err">Quay lại thư mục</button>
            </div>
        `;
        document.getElementById("btn-hub-err").addEventListener("click", () => navigateTo("subtopics", { topicId: parentTopicId, subjectId }));
    }
}
