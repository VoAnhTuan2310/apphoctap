/* ==========================================================================
   SUBJECT DETAIL COMPONENT (subject.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { navigateTo } from "../app.js";

/**
 * Render the Subject detail page with lists of topics fetched from backend
 * @param {HTMLElement} container 
 * @param {string} subjectId 
 */
export async function renderSubject(container, subjectId) {
    // Show loading spinner
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        // Fetch subjects and topics in parallel
        const [subjects, topics] = await Promise.all([
            apiService.getSubjects(),
            apiService.getTopics(subjectId)
        ]);

        const subject = subjects.find(s => s.id === subjectId);
        
        if (!subject) {
            container.innerHTML = `
                <div class="container" style="text-align: center; padding: 40px 0;">
                    <h2>Không tìm thấy môn học yêu cầu.</h2>
                    <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-err-back">Quay lại trang chủ</button>
                </div>
            `;
            document.getElementById("btn-err-back").addEventListener("click", () => navigateTo("dashboard"));
            return;
        }

        // Main header block
        let html = `
            <div class="container" style="max-width: 900px; margin: 0 auto; animation: fadeIn var(--transition-normal);">
                <!-- Subject Banner Header (Glowing space style) -->
                <div class="subject-banner glowing-card shining-border" style="border-left: 8px solid ${subject.color}; padding: 24px 30px; margin-bottom: 30px; border-radius: var(--radius-lg);">
                    <button class="btn-back" id="btn-subject-back" title="Quay lại Trang chủ" style="margin-right: 16px;">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-size: 28px; color: ${subject.color};"><i class="fa-solid ${subject.icon}"></i></span>
                            <h1 style="font-size: 26px; color: var(--text-primary);">Môn: ${subject.title}</h1>
                        </div>
                        <p style="color: var(--text-secondary); margin-top: 4px; font-size: 14px; line-height: 1.5;">${subject.description}</p>
                    </div>
                </div>

                <div class="section-title" style="margin-bottom: 20px;">
                    <i class="fa-solid fa-list-check text-purple" style="font-size: 18px;"></i>
                    <h2>Danh sách chủ đề ôn luyện</h2>
                </div>

                <div class="topic-list" style="display: flex; flex-direction: column; gap: 16px;">
        `;

        // Loop through topics
        topics.forEach(topic => {
            const hasLessons = topic.lessons_count > 0;
            const hasFlashcards = topic.flashcards_count > 0;
            const hasQuizzes = topic.quizzes_count > 0;
            
            html += `
                <div class="topic-card glowing-card" 
                     style="display: flex; justify-content: space-between; align-items: center; padding: 22px 28px; border-radius: var(--radius-lg); flex-wrap: wrap; gap: 20px; transition: all var(--transition-fast); cursor: ${topic.has_subtopics ? 'pointer' : 'default'};"
                     id="topic-card-${topic.id}">
                    
                    <div class="topic-details" style="flex: 1; min-width: 250px;">
                        <h3 style="font-size: 19px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: flex; align-items: center; gap: 8px;">
                            ${topic.has_subtopics ? `<i class="fa-solid fa-folder text-yellow" style="color: #eab308; font-size: 20px;"></i>` : ''}
                            ${topic.title}
                        </h3>
                        <p style="color: var(--text-secondary); font-size: 13px; line-height: 1.5; margin-bottom: 12px;">${topic.description || 'Không có mô tả chi tiết.'}</p>
                        
                        <div style="display: flex; gap: 12px; margin-top: 10px; flex-wrap: wrap; font-size: 12px; font-weight: 600;">
                            ${hasLessons ? `<span class="badge-glow-purple" style="padding: 4px 10px; border-radius: 12px;"><i class="fa-solid fa-book-open"></i> ${topic.lessons_count} bài lý thuyết</span>` : ''}
                            ${hasFlashcards ? `<span class="badge-glow-teal" style="padding: 4px 10px; border-radius: 12px;"><i class="fa-solid fa-clone"></i> ${topic.flashcards_count} thẻ ghi nhớ</span>` : ''}
                            ${hasQuizzes ? `<span class="badge-glow-purple" style="padding: 4px 10px; border-radius: 12px;"><i class="fa-solid fa-circle-question"></i> ${topic.quizzes_count} câu trắc nghiệm</span>` : ''}
                        </div>
                    </div>
                    
                    <div class="topic-actions" style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                        ${topic.has_subtopics ? `
                            <button class="btn-mode sparkle-btn" data-topic-id="${topic.id}" data-mode="subtopics"
                                    style="padding: 8px 18px; font-size: 13px; font-weight: 700; height: 38px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                <i class="fa-solid fa-folder-open"></i> Mở thư mục con
                            </button>
                        ` : `
                            ${hasLessons ? `
                                <button class="btn-mode" data-topic-id="${topic.id}" data-mode="lessons" 
                                        style="background: rgba(139, 92, 246, 0.08); border: 1px solid rgba(139, 92, 246, 0.25); color: var(--primary); padding: 8px 14px; font-size: 13px; font-weight: 700; height: 38px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                    <i class="fa-solid fa-book-open text-purple"></i> Lý thuyết
                                </button>
                            ` : ''}
                            ${hasFlashcards ? `
                                <button class="btn-mode" data-topic-id="${topic.id}" data-mode="flashcards"
                                        style="border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); padding: 8px 14px; font-size: 13px; font-weight: 700; height: 38px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                    <i class="fa-solid fa-clone text-purple"></i> Flashcard
                                </button>
                            ` : ''}
                            ${hasQuizzes ? `
                                <button class="btn-mode" data-topic-id="${topic.id}" data-mode="practice"
                                        style="border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); padding: 8px 14px; font-size: 13px; font-weight: 700; height: 38px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                    <i class="fa-solid fa-pen-ruler text-purple"></i> Luyện tập
                                </button>
                                <button class="btn-mode sparkle-btn" data-topic-id="${topic.id}" data-mode="exam"
                                        style="padding: 8px 16px; font-size: 13px; font-weight: 700; height: 38px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all var(--transition-fast);">
                                    <i class="fa-solid fa-graduation-cap"></i> Thi thử
                                </button>
                            ` : ''}
                        `}
                    </div>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Back to dashboard
        document.getElementById("btn-subject-back").addEventListener("click", () => {
            navigateTo("dashboard");
        });

        // Click on folder card navigates directly to subtopics
        topics.forEach(topic => {
            if (topic.has_subtopics) {
                const card = document.getElementById(`topic-card-${topic.id}`);
                card.addEventListener("click", (e) => {
                    // Check that the click didn't come from button
                    if (!e.target.closest("button")) {
                        navigateTo("subtopics", { topicId: topic.id, subjectId });
                    }
                });
            }
        });

        // Attach topic mode button event listeners
        const modeButtons = container.querySelectorAll(".btn-mode");
        modeButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const topicId = btn.getAttribute("data-topic-id");
                const mode = btn.getAttribute("data-mode");
                
                if (mode === "subtopics") {
                    navigateTo("subtopics", { topicId, subjectId });
                } else if (mode === "lessons") {
                    navigateTo("lessons", { topicId, subjectId });
                } else {
                    navigateTo("quiz", { subjectId, topicId, mode });
                }
            });
            
            // Subtle button hover scale adjustments (in code for absolute Vanilla compatibility)
            if (!btn.classList.contains("sparkle-btn")) {
                btn.addEventListener("mouseenter", () => {
                    btn.style.transform = "translateY(-2px)";
                    btn.style.borderColor = "var(--primary)";
                });
                btn.style.transition = "all var(--transition-fast)";
                btn.addEventListener("mouseleave", () => {
                    btn.style.transform = "translateY(0)";
                    btn.style.borderColor = "var(--border-color)";
                });
            }
        });

    } catch (error) {
        console.error("Lỗi tải chủ đề:", error);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Lỗi tải dữ liệu chủ đề.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-err-back">Quay lại trang chủ</button>
            </div>
        `;
        document.getElementById("btn-err-back").addEventListener("click", () => navigateTo("dashboard"));
    }
}
