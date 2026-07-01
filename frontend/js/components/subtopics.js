/* ==========================================================================
   SUBTOPICS COMPONENT (subtopics.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { navigateTo } from "../app.js";

/**
 * Render the Subtopics folder content page
 * @param {HTMLElement} container 
 * @param {object} params { topicId, subjectId }
 */
export async function renderSubtopics(container, { topicId, subjectId }) {
    // Show loading spinner
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        // Fetch parent topic details and the list of subtopics in parallel
        const [topics, subtopics] = await Promise.all([
            apiService.getTopics(subjectId),
            apiService.getSubtopics(topicId)
        ]);

        const parentTopic = topics.find(t => t.id === topicId);
        const parentTitle = parentTopic ? parentTopic.title : "Thư mục chủ đề";

        let html = `
            <div class="container" style="max-width: 900px; margin: 0 auto; animation: fadeIn var(--transition-normal);">
                <!-- Header Banner -->
                <div class="subject-banner glowing-card shining-border" style="border-left: 8px solid var(--primary); padding: 24px 30px; margin-bottom: 30px; border-radius: var(--radius-lg);">
                    <button class="btn-back" id="btn-subtopics-back" title="Quay lại Môn học" style="margin-right: 16px;">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-size: 28px; color: var(--primary);"><i class="fa-solid fa-folder-open text-yellow"></i></span>
                            <h1 style="font-size: 24px; color: var(--text-primary);">${parentTitle}</h1>
                        </div>
                        <p style="color: var(--text-secondary); margin-top: 4px; font-size: 13px;">Chọn một chủ đề con bên dưới để bắt đầu học tập và kiểm tra.</p>
                    </div>
                </div>

                <div class="section-title" style="margin-bottom: 20px;">
                    <i class="fa-solid fa-folder-tree text-purple" style="font-size: 18px;"></i>
                    <h2>Danh sách các chủ đề con</h2>
                </div>

                <div class="subtopic-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px;">
        `;

        if (subtopics.length === 0) {
            html += `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary);">
                    <i class="fa-regular fa-folder-open" style="font-size: 40px; margin-bottom: 12px; display: block; opacity: 0.5;"></i>
                    Không có chủ đề con nào trong thư mục này. Bạn có thể sử dụng AI Vạn Năng để tự động soạn thêm!
                </div>
            `;
        } else {
            subtopics.forEach(sub => {
                html += `
                    <div class="subtopic-card glowing-card" data-sub-id="${sub.id}"
                         style="padding: 24px; border-radius: var(--radius-lg); cursor: pointer; transition: all var(--transition-fast); display: flex; flex-direction: column; justify-content: space-between; height: 180px;">
                        
                        <div>
                            <h3 style="font-size: 17px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: flex; align-items: center; gap: 8px;">
                                <i class="fa-regular fa-file-lines text-purple" style="font-size: 16px;"></i>
                                ${sub.title}
                            </h3>
                            <p style="color: var(--text-secondary); font-size: 12px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 12px;">
                                ${sub.description || 'Học tập từ vựng, trắc nghiệm và đọc tài liệu.'}
                            </p>
                        </div>
                        
                        <div style="display: flex; gap: 8px; flex-wrap: wrap; font-size: 11px; font-weight: 600; border-top: 1px solid var(--border-color); padding-top: 12px;">
                            ${sub.lessons_count > 0 ? `<span style="color: var(--primary);"><i class="fa-solid fa-book-open"></i> ${sub.lessons_count} bài</span>` : ''}
                            ${sub.flashcards_count > 0 ? `<span style="color: var(--teal);"><i class="fa-solid fa-clone"></i> ${sub.flashcards_count} thẻ</span>` : ''}
                            ${sub.quizzes_count > 0 ? `<span style="color: var(--primary);"><i class="fa-solid fa-circle-question"></i> ${sub.quizzes_count} câu</span>` : ''}
                        </div>
                    </div>
                `;
            });
        }

        html += `
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Back button action
        document.getElementById("btn-subtopics-back").addEventListener("click", () => {
            navigateTo("subject", subjectId);
        });

        // Click card action
        const cards = container.querySelectorAll(".subtopic-card");
        cards.forEach(card => {
            card.addEventListener("click", () => {
                const subId = card.getAttribute("data-sub-id");
                navigateTo("topic-hub", { topicId: subId, parentTopicId: topicId, subjectId });
            });

            // Card hover scale effects
            card.addEventListener("mouseenter", () => {
                card.style.transform = "translateY(-4px)";
                card.style.borderColor = "var(--primary)";
            });
            card.addEventListener("mouseleave", () => {
                card.style.transform = "translateY(0)";
                card.style.borderColor = "var(--border-color)";
            });
        });

    } catch (err) {
        console.error("Lỗi khi tải chủ đề con:", err);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Lỗi tải thư mục chủ đề.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-sub-err">Quay lại môn học</button>
            </div>
        `;
        document.getElementById("btn-sub-err").addEventListener("click", () => navigateTo("subject", subjectId));
    }
}
