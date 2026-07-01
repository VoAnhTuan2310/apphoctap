/* ==========================================================================
   THEORY LESSONS COMPONENT (lesson.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { navigateTo } from "../app.js";

/**
 * Render the list of lessons of a specific topic
 * @param {HTMLElement} container 
 * @param {string} topicId 
 * @param {string} subjectId 
 */
export async function renderLessons(container, topicId, subjectId) {
    // Show spinner
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        const [lessons, topic, subject] = await Promise.all([
            apiService.getLessons(topicId),
            apiService.getTopicDetail(topicId).catch(() => null),
            apiService.getSubjects().then(list => list.find(s => s.id === subjectId))
        ]);

        const topicTitle = topic ? topic.title : "Chủ đề";

        let html = `
            <div class="container" style="max-width: 800px; margin: 0 auto;">
                <!-- Header / Navigation -->
                <div class="subject-header" style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px;">
                    <button class="btn-back" id="btn-lessons-back" title="Quay lại Môn học">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--text-secondary);">
                            <span>${subject.title}</span>
                            <i class="fa-solid fa-chevron-right" style="font-size: 10px;"></i>
                            <span>${topicTitle}</span>
                        </div>
                        <h1 style="font-size: 26px; margin-top: 4px;"><i class="fa-solid fa-book-open text-purple"></i> Bài học Lý thuyết</h1>
                    </div>
                </div>

                <!-- Lessons List -->
                <div class="workspace-main" style="padding: 24px;">
                    <p style="color: var(--text-secondary); margin-bottom: 20px;">Chọn một bài học dưới đây để bắt đầu ôn tập lý thuyết chi tiết:</p>
                    
                    <div class="lessons-list" style="display: flex; flex-direction: column; gap: 12px;">
        `;

        if (lessons.length === 0) {
            html += `
                <div style="text-align: center; padding: 40px 0; color: var(--text-secondary);">
                    <i class="fa-solid fa-folder-open" style="font-size: 40px; margin-bottom: 12px; opacity: 0.5;"></i>
                    <p>Hiện chưa có bài viết lý thuyết nào cho chủ đề này.</p>
                    <p style="font-size: 13px; margin-top: 4px;">Bạn có thể vào Admin Panel để yêu cầu AI tự động soạn thảo lý thuyết!</p>
                </div>
            `;
        } else {
            lessons.forEach((ls, idx) => {
                html += `
                    <div class="lesson-row-card" data-id="${ls.id}"
                         style="display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; 
                                border-radius: var(--radius-md); border: 1px solid var(--border-color); 
                                background: var(--bg-card); cursor: pointer; transition: all var(--transition-fast);">
                        <div style="display: flex; align-items: center; gap: 16px;">
                            <span class="lesson-number-badge" 
                                  style="width: 32px; height: 32px; border-radius: 50%; background: var(--primary); 
                                         color: var(--text-on-primary); display: flex; align-items: center; 
                                         justify-content: center; font-weight: 700; font-size: 14px;">
                                ${idx + 1}
                            </span>
                            <span style="font-weight: 600; font-size: 16px; color: var(--text-primary);">${ls.title}</span>
                        </div>
                        <i class="fa-solid fa-chevron-right text-purple" style="font-size: 14px;"></i>
                    </div>
                `;
            });
        }

        html += `
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Bind events
        document.getElementById("btn-lessons-back").addEventListener("click", () => {
            navigateTo("subject", { subjectId });
        });

        const cards = container.querySelectorAll(".lesson-row-card");
        cards.forEach(card => {
            card.addEventListener("click", () => {
                const lessonId = card.getAttribute("data-id");
                navigateTo("lesson-detail", { lessonId, topicId, subjectId });
            });
            
            // Hover styles in JS for Vanilla CSS control
            card.addEventListener("mouseenter", () => {
                card.style.borderColor = "var(--primary)";
                card.style.background = "var(--bg-card-hover)";
                card.style.transform = "translateX(6px)";
            });
            card.addEventListener("mouseleave", () => {
                card.style.borderColor = "var(--border-color)";
                card.style.background = "var(--bg-card)";
                card.style.transform = "translateX(0)";
            });
        });

    } catch (err) {
        console.error("Lỗi tải danh sách bài học:", err);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Đã xảy ra lỗi khi tải danh sách bài học.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-lessons-err-back">Quay lại</button>
            </div>
        `;
        document.getElementById("btn-lessons-err-back").addEventListener("click", () => navigateTo("subject", { subjectId }));
    }
}

/**
 * Render details of a specific lesson article
 * @param {HTMLElement} container 
 * @param {string} lessonId 
 * @param {string} topicId 
 * @param {string} subjectId 
 */
export async function renderLessonDetail(container, lessonId, topicId, subjectId) {
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        const lesson = await apiService.getLessonDetail(lessonId);

        let html = `
            <div class="container" style="max-width: 800px; margin: 0 auto;">
                <!-- Header / Navigation -->
                <div class="subject-header" style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px;">
                    <button class="btn-back" id="btn-lesson-detail-back" title="Quay lại danh sách bài học">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div>
                        <span style="font-size: 13px; color: var(--text-secondary); text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Bài đọc lý thuyết</span>
                        <h1 style="font-size: 26px; margin-top: 2px; color: var(--text-primary);">${lesson.title}</h1>
                    </div>
                </div>

                <!-- Main Lesson Reader -->
                <div class="workspace-main lesson-reader-content" 
                     style="padding: 32px 40px; font-family: var(--font-body); font-size: 16px; line-height: 1.8; color: var(--text-primary); overflow-x: hidden;">
                    ${parseMarkdown(lesson.content)}
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Bind events
        document.getElementById("btn-lesson-detail-back").addEventListener("click", () => {
            navigateTo("lessons", { topicId, subjectId });
        });

    } catch (err) {
        console.error("Lỗi tải chi tiết bài học:", err);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Đã xảy ra lỗi khi tải nội dung bài học.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-lesson-detail-err-back">Quay lại</button>
            </div>
        `;
        document.getElementById("btn-lesson-detail-err-back").addEventListener("click", () => navigateTo("lessons", { topicId, subjectId }));
    }
}

/**
 * Simple Markdown to HTML parser for high quality articles reading
 */
function parseMarkdown(md) {
    if (!md) return "";

    // Escape basic tags to prevent XSS
    let html = md
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Code blocks with syntax highlighting layout
    html = html.replace(/```(javascript|js|html|css)?([\s\S]*?)```/gm, (match, lang, code) => {
        const displayLang = lang ? lang.toUpperCase() : "CODE";
        return `
            <div class="code-block-container" style="margin: 20px 0; border-radius: var(--radius-md); border: 1px solid var(--border-color); overflow: hidden; background: #1e1e3f;">
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 16px; background: rgba(255,255,255,0.06); font-size: 12px; font-weight: 700; color: var(--text-secondary); border-bottom: 1px solid var(--border-color);">
                    <span>${displayLang}</span>
                    <button class="btn-copy-code" style="background: none; border: none; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; gap: 4px;" onclick="navigator.clipboard.writeText(\`${code.trim().replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`); this.innerHTML='<i class=\\'fa-solid fa-check text-success\\'></i> Copy'; setTimeout(() => this.innerHTML='Copy', 2000);">Copy</button>
                </div>
                <pre style="padding: 16px; margin: 0; overflow-x: auto; font-family: monospace; font-size: 14px; color: #a9b2c3; line-height: 1.5;"><code>${code.trim()}</code></pre>
            </div>
        `;
    });

    // Headings
    html = html
        .replace(/^### (.*?)$/gm, "<h3 style='margin: 24px 0 12px; font-size: 18px; color: var(--text-primary); font-weight: 700;'>$1</h3>")
        .replace(/^## (.*?)$/gm, "<h2 style='margin: 28px 0 16px; font-size: 22px; color: var(--primary); font-weight: 700; border-bottom: 1px solid var(--border-color); padding-bottom: 8px;'>$1</h2>")
        .replace(/^# (.*?)$/gm, "<h1 style='margin: 32px 0 20px; font-size: 26px; color: var(--text-primary); font-weight: 800;'>$1</h1>");

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

    // Bullet points (lists)
    html = html.replace(/^\- (.*?)$/gm, "<li style='margin-left: 20px; margin-bottom: 8px; list-style-type: disc;'>$1</li>");

    // Inline code blocks
    html = html.replace(/`(.*?)`/g, "<code style='background: rgba(99,102,241,0.12); color: var(--primary); padding: 2px 6px; border-radius: var(--radius-sm); font-family: monospace; font-size: 14px;'>$1</code>");

    // Double newlines to paragraphs
    html = html.replace(/\n\n/g, "</p><p style='margin-bottom: 16px;'>");
    
    // Single newlines to line breaks (preserving block layouts)
    html = html.replace(/\n/g, "<br>");
    
    // Wrap in standard paragraph tags if not already done
    return `<p style='margin-bottom: 16px;'>` + html + `</p>`;
}
