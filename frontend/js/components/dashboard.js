/* ==========================================================================
   DASHBOARD COMPONENT (dashboard.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { getQuizHistory, getSubjectProgress, getUserStats } from "../storage.js";
import { navigateTo } from "../app.js";

/**
 * Render the main dashboard screen dynamically fetching from database
 * @param {HTMLElement} container 
 */
export async function renderDashboard(container) {
    // Show spinner while loading
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        // Fetch subjects, user stats, and history in parallel
        const [subjects, stats, history] = await Promise.all([
            apiService.getSubjects(),
            getUserStats(),
            getQuizHistory()
        ]);

        const totalExams = history.length;
        
        // Calculate average accuracy
        let totalCorrect = 0;
        let totalQuestions = 0;
        history.forEach(item => {
            totalCorrect += item.correctCount || 0;
            totalQuestions += item.totalCount || 0;
        });
        const avgAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

        // Render Dashboard Container
        let html = `
            <div class="container" style="max-width: 1100px; margin: 0 auto; animation: fadeIn var(--transition-normal);">
                <!-- Hero Dashboard Banner -->
                <div class="dashboard-hero glowing-card shining-border" style="padding: 30px; margin-bottom: 30px; display: flex; align-items: center; justify-content: space-between; border-radius: var(--radius-lg);">
                    <div class="hero-content" style="max-width: 700px;">
                        <h1 class="neon-text" style="font-size: 32px; font-weight: 800; margin-bottom: 8px;">Hệ thống Ôn luyện EduQuiz</h1>
                        <p style="color: var(--text-secondary); font-size: 15px; line-height: 1.6;">Chào mừng bạn quay trở lại! Hệ thống học tập thông minh tự động kết nối cơ sở dữ liệu SQLite và tích hợp các Trợ lý Trí tuệ Nhân tạo (Gemini API) đắc lực giúp bạn tiến bộ mỗi ngày.</p>
                    </div>
                    <div class="hero-visual-badge" style="width: 80px; height: 80px; border-radius: 50%; background: rgba(139, 92, 246, 0.12); display: flex; align-items: center; justify-content: center; border: 1px solid rgba(139, 92, 246, 0.3);">
                        <i class="fa-solid fa-rocket text-purple" style="font-size: 36px; animation: floatGlow 4s infinite alternate ease-in-out;"></i>
                    </div>
                </div>

                <!-- Main Columns Layout: Left Arena, Right Sidebar Controls -->
                <div class="dashboard-grid-layout" style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px; margin-bottom: 30px;">
                    
                    <!-- LEFT COLUMN: Learning Arena (Subjects list) -->
                    <div style="display: flex; flex-direction: column; gap: 20px;">
                        <div class="section-title" style="margin-bottom: 0px;">
                            <i class="fa-solid fa-graduation-cap text-purple" style="font-size: 20px;"></i>
                            <h2>Lựa chọn Môn học & Học phần</h2>
                        </div>
                        
                        <div class="subjects-list-container" style="display: flex; flex-direction: column; gap: 16px;">
        `;

        // Render Subject Cards
        for (const subject of subjects) {
            const topics = await apiService.getTopics(subject.id);
            const subjectData = { ...subject, topics };
            
            const progress = getSubjectProgress(subject.id, history, subjectData);
            const topicCount = topics.length;

            html += `
                <div class="category-card glowing-card" data-subject-id="${subject.id}" 
                     style="--card-color: ${subject.color}; --card-bg-light: ${subject.bg_color_light}; display: flex; flex-direction: row; align-items: center; justify-content: space-between; padding: 22px 28px; cursor: pointer; min-height: auto; gap: 20px;">
                    
                    <div style="display: flex; align-items: center; gap: 20px; flex: 1;">
                        <div class="card-icon" style="width: 56px; height: 56px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 24px; background: ${subject.bg_color_light}; color: ${subject.color};">
                            <i class="fa-solid ${subject.icon}"></i>
                        </div>
                        
                        <div style="flex: 1;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <h3 style="font-size: 19px; font-weight: 700; margin: 0; color: var(--text-primary);">${subject.title}</h3>
                                <span class="card-badge" style="background: rgba(255,255,255,0.05); border: 1px solid var(--border-color); padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase;">
                                    ${topicCount} chủ đề
                                </span>
                            </div>
                            <p style="color: var(--text-secondary); font-size: 13px; margin: 4px 0 12px; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden;">
                                ${subject.description}
                            </p>
                            
                            <!-- Progress Bar -->
                            <div class="card-progress" style="max-width: 400px;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">
                                    <span>Tiến độ hoàn thành môn học</span>
                                    <span>${progress}%</span>
                                </div>
                                <div class="progress-track" style="height: 6px; background: var(--border-color); border-radius: 3px; overflow: hidden;">
                                    <div class="progress-bar" style="width: ${progress}%; height: 100%; background: ${subject.color}; border-radius: 3px;"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card-action-arrow" style="width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; color: var(--text-muted); transition: all var(--transition-fast);">
                        <i class="fa-solid fa-arrow-right" style="font-size: 14px;"></i>
                    </div>
                </div>
            `;
        }

        html += `
                        </div>
                    </div>

                    <!-- RIGHT COLUMN: AI Command Center & User Stats Dashboard Sidebar -->
                    <div style="display: flex; flex-direction: column; gap: 24px;">
                        
                        <!-- 1. Achievement Dashboard Section -->
                        <div class="glowing-card" style="padding: 24px; border-radius: var(--radius-lg);">
                            <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                                <i class="fa-solid fa-chart-simple text-purple" style="font-size: 18px;"></i>
                                Hiệu năng ôn tập hôm nay
                            </h3>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                                <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px 10px; text-align: center;">
                                    <div style="font-size: 26px; font-weight: 800; color: #f97316;">${stats.streak}🔥</div>
                                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 600; margin-top: 2px;">Ngày Streak liên tiếp</div>
                                </div>
                                <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px 10px; text-align: center;">
                                    <div style="font-size: 26px; font-weight: 800; color: #eab308;">${stats.xp}⭐</div>
                                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 600; margin-top: 2px;">Điểm tích lũy XP</div>
                                </div>
                            </div>
                            
                            <!-- Daily XP progress bar target -->
                            <div class="card-progress">
                                <div class="progress-info" style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: var(--text-muted); margin-bottom: 6px;">
                                    <span>Mục tiêu hàng ngày (50 XP)</span>
                                    <span>${Math.min(100, Math.round((stats.xp / 50) * 100))}%</span>
                                </div>
                                <div class="progress-track" style="height: 8px; background: var(--border-color); border-radius: 4px; overflow: hidden;">
                                    <div class="progress-bar" style="width: ${Math.min(100, Math.round((stats.xp / 50) * 100))}%; height: 100%; background: linear-gradient(90deg, var(--primary), var(--secondary)); border-radius: 4px;"></div>
                                </div>
                            </div>
                        </div>

                        <!-- 2. AI Command Center Hub -->
                        <div class="glowing-card" style="padding: 24px; border: 1px solid rgba(139, 92, 246, 0.35); border-radius: var(--radius-lg);">
                            <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                                <i class="fa-solid fa-wand-magic-sparkles text-purple" style="font-size: 18px;"></i>
                                Trạm điều khiển AI (Gemini)
                            </h3>
                            <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px;">
                                Tận dụng hệ thống Trí tuệ Nhân tạo thông minh để tự động hóa học tập:
                            </p>
                            <div style="display: flex; flex-direction: column; gap: 10px; font-size: 12px; font-weight: 600;">
                                <div style="display: flex; align-items: center; gap: 10px; color: var(--text-primary);">
                                    <i class="fa-solid fa-circle-check text-success" style="font-size: 14px;"></i>
                                    <span>Guardrail Chatbot (🤖 góc phải)</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 10px; color: var(--text-primary);">
                                    <i class="fa-solid fa-circle-check text-success" style="font-size: 14px;"></i>
                                    <span>AI Soạn đề trắc nghiệm SQLite</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 10px; color: var(--text-primary);">
                                    <i class="fa-solid fa-circle-check text-success" style="font-size: 14px;"></i>
                                    <span>AI Tự tạo từ vựng Flashcard</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 10px; color: var(--text-primary);">
                                    <i class="fa-solid fa-circle-check text-success" style="font-size: 14px;"></i>
                                    <span>AI Viết tài liệu học lý thuyết</span>
                                </div>
                            </div>
                            
                            <button class="btn-action sparkle-btn" id="btn-sidebar-admin-ai" 
                                    style="width: 100%; margin-top: 20px; font-weight: 700; font-size: 13px; height: 42px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; gap: 8px;">
                                <i class="fa-solid fa-wand-magic-sparkles"></i> Mở AI Soạn Thảo Đề
                            </button>
                        </div>

                    </div>
                </div>

                <!-- BOTTOM: Recent activity Timeline section -->
                <div class="dashboard-section glowing-card" style="padding: 28px; border-radius: var(--radius-lg);">
                    <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 18px; display: flex; align-items: center; gap: 10px;">
                        <i class="fa-solid fa-clock-rotate-left text-purple" style="font-size: 18px;"></i>
                        Nhật ký Luyện tập Gần đây
                    </h3>
        `;

        if (history.length === 0) {
            html += `
                <div style="text-align: center; padding: 30px 0; color: var(--text-secondary);">
                    <i class="fa-solid fa-pen-nib" style="font-size: 36px; opacity: 0.4; margin-bottom: 10px;"></i>
                    <p style="font-size: 14px;">Bạn chưa thực hiện bài luyện tập nào. Kết quả luyện thi sẽ hiển thị tại đây!</p>
                </div>
            `;
        } else {
            html += `<div style="display: flex; flex-direction: column; gap: 12px;">`;
            
            // Render only last 3 records to keep it clean and focused
            const recentHistory = history.slice(0, 3);
            
            recentHistory.forEach(item => {
                const date = new Date(item.timestamp).toLocaleDateString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "numeric",
                    month: "numeric"
                });
                
                const percent = Math.round((item.correctCount / item.totalCount) * 100);
                const scoreColor = percent >= 80 ? "var(--success)" : percent >= 50 ? "var(--warning)" : "var(--danger)";
                const modeLabel = item.mode === "exam" ? "Thi thử" : item.mode === "flashcards" ? "Flashcards" : "Luyện tập";
                const modeBadgeStyle = item.mode === "exam" ? "badge-glow-teal" : "badge-glow-purple";

                html += `
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: rgba(255,255,255,0.02); flex-wrap: wrap; gap: 12px;">
                        <div style="display: flex; align-items: center; gap: 14px;">
                            <span class="${modeBadgeStyle}" style="font-size: 11px; padding: 4px 10px; border-radius: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
                                ${modeLabel}
                            </span>
                            <div>
                                <div style="font-weight: 700; font-size: 15px; color: var(--text-primary);">${item.subjectTitle}</div>
                                <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                                    ${item.topicTitle} &bull; <i class="fa-regular fa-clock"></i> ${date}
                                </div>
                            </div>
                        </div>
                        
                        <div style="display: flex; align-items: center; gap: 20px;">
                            <div style="text-align: right;">
                                <div style="font-weight: 800; font-size: 18px; color: ${scoreColor};">${item.correctCount}/${item.totalCount}</div>
                                <div style="font-size: 11px; color: var(--text-muted); font-weight: 600;">Câu đúng (${percent}%)</div>
                            </div>
                            
                            <button class="btn-action sparkle-btn" data-history-id="${item.id}"
                                    style="padding: 6px 14px; font-size: 12px; font-weight: 700; height: 32px; border-radius: 6px;">
                                Xem kết quả
                            </button>
                        </div>
                    </div>
                `;
            });
            
            html += `</div>`;
        }

        html += `
                </div>
            </div>
        `;

        container.innerHTML = html;

        // 1. Attach click event listeners to Category Cards
        const cards = container.querySelectorAll(".category-card");
        cards.forEach(card => {
            card.addEventListener("click", () => {
                const subjectId = card.getAttribute("data-subject-id");
                navigateTo("subject", { subjectId });
            });

            // Card hover dynamics in JS
            card.addEventListener("mouseenter", () => {
                const arrow = card.querySelector(".card-action-arrow");
                arrow.style.transform = "translateX(4px)";
                arrow.style.borderColor = "var(--primary)";
                arrow.style.background = "rgba(139,92,246,0.12)";
            });
            card.addEventListener("mouseleave", () => {
                const arrow = card.querySelector(".card-action-arrow");
                arrow.style.transform = "translateX(0)";
                arrow.style.borderColor = "var(--border-color)";
                arrow.style.background = "rgba(255,255,255,0.03)";
            });
        });

        // 2. Attach click event for Sidebar Admin AI button
        const btnAdminAI = document.getElementById("btn-sidebar-admin-ai");
        if (btnAdminAI) {
            btnAdminAI.addEventListener("click", () => {
                navigateTo("admin");
            });
        }

        // 3. Attach click event for timeline results buttons
        const resultBtns = container.querySelectorAll("[data-history-id]");
        resultBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const historyId = btn.getAttribute("data-history-id");
                const record = history.find(item => item.id === historyId);
                if (record) {
                    navigateTo("result", { quizRecord: record, awardedXP: 0 });
                }
            });
        });
        
    } catch (error) {
        console.error("Lỗi tải dashboard:", error);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Đã xảy ra lỗi khi kết nối với máy chủ API.</h2>
                <p style="color: var(--text-secondary); margin-top: 10px;">Vui lòng kiểm tra xem Backend Server đã được bật chưa.</p>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" onclick="location.reload()">Thử lại</button>
            </div>
        `;
    }
}
