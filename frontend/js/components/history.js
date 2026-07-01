/* ==========================================================================
   HISTORY COMPONENT (history.js)
   ========================================================================== */

import { getQuizHistory, clearAllData } from "../storage.js";
import { navigateTo } from "../app.js";
import { showModal } from "./quiz.js";

/**
 * Render the learning/quiz attempt history page fetched from backend database
 * @param {HTMLElement} container 
 */
export async function renderHistory(container) {
    // Show spinner
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        const history = await getQuizHistory();

        let html = `
            <div class="container" style="max-width: 800px; margin: 0 auto;">
                <div class="history-container">
                    <div class="history-header">
                        <h2>Lịch sử luyện tập</h2>
                        ${history.length > 0 ? `
                            <button class="btn-action" id="btn-clear-history" style="color: var(--danger); border-color: var(--danger-light);">
                                <i class="fa-solid fa-trash-can"></i> Xóa tất cả
                            </button>
                        ` : ''}
                    </div>

                    ${history.length === 0 ? `
                        <div style="text-align: center; padding: 40px 0;">
                            <span style="font-size: 48px; color: var(--text-muted);"><i class="fa-solid fa-clock-rotate-left"></i></span>
                            <h3 style="margin-top: 16px;">Chưa có dữ liệu làm bài</h3>
                            <p style="color: var(--text-secondary); margin-top: 8px;">Toàn bộ kết quả luyện tập của bạn sẽ xuất hiện tại đây.</p>
                            <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-history-home">
                                Bắt đầu học ngay
                            </button>
                        </div>
                    ` : `
                        <div class="history-list">
                            ${history.map(item => {
                                const date = new Date(item.timestamp);
                                const dateString = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')} - ${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
                                const accuracy = Math.round((item.correctCount / item.totalCount) * 100);
                                
                                return `
                                    <div class="history-item">
                                        <div>
                                            <div class="history-subject">${item.subjectTitle} &raquo; ${item.topicTitle}</div>
                                            <div class="history-date">
                                                <i class="fa-solid fa-calendar-days"></i> ${dateString} | Chế độ: ${item.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}
                                            </div>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 16px;">
                                            <div class="history-score">${item.correctCount}/${item.totalCount} (${accuracy}%)</div>
                                            <button class="btn-mode btn-mode-primary btn-view-old-result" data-record-id="${item.id}" style="padding: 6px 12px; font-size:12px;">
                                                Xem lại
                                            </button>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `}
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Go Home if history is empty
        if (history.length === 0) {
            document.getElementById("btn-history-home").addEventListener("click", () => navigateTo("dashboard"));
            return;
        }

        // View old result click listener
        const viewBtns = container.querySelectorAll(".btn-view-old-result");
        viewBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const recordId = btn.getAttribute("data-record-id");
                const record = history.find(r => r.id === recordId);
                if (record) {
                    navigateTo("result", { quizRecord: record, awardedXP: 0 });
                }
            });
        });

        // Clear history action
        const clearBtn = document.getElementById("btn-clear-history");
        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                showModal({
                    title: "Xóa toàn bộ lịch sử?",
                    body: "Thao tác này sẽ xóa vĩnh viễn toàn bộ lịch sử và tiến trình học tập của bạn. Điểm tích lũy XP và Streak cũng sẽ được làm mới.",
                    confirmText: "Xóa sạch dữ liệu",
                    cancelText: "Hủy",
                    onConfirm: async () => {
                        await clearAllData();
                        navigateTo("dashboard");
                    }
                });
            });
        }

    } catch (err) {
        console.error("Lỗi khi tải lịch sử:", err);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Lỗi tải lịch sử từ máy chủ.</h2>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" onclick="location.reload()">Thử lại</button>
            </div>
        `;
    }
}
