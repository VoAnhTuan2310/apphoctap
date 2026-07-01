/* ==========================================================================
   ADMIN PANEL COMPONENT (admin.js)
   ========================================================================== */

import { apiService } from "../api.js";
import { navigateTo } from "../app.js";

/**
 * Render the Admin Panel
 * @param {HTMLElement} container 
 */
export async function renderAdmin(container) {
    // Show loading spinner initially
    container.innerHTML = `
        <div class="loader-container">
            <div class="loader"></div>
        </div>
    `;

    try {
        const subjects = await apiService.getSubjects();

        let html = `
            <div class="container" style="max-width: 900px; margin: 0 auto; animation: fadeIn var(--transition-normal);">
                <!-- Header -->
                <div class="subject-banner glowing-card shining-border" style="border-left: 8px solid var(--primary); padding: 24px 30px; margin-bottom: 30px; border-radius: var(--radius-lg);">
                    <button class="btn-back" id="btn-admin-back" title="Quay lại Trang chủ" style="margin-right: 16px;">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-size: 28px; color: var(--primary);"><i class="fa-solid fa-user-gear"></i></span>
                            <h1 style="font-size: 26px; color: var(--text-primary);">Trang Quản trị & AI Soạn Đề</h1>
                        </div>
                        <p style="color: var(--text-secondary); margin-top: 4px; font-size: 14px;">Quản trị viên có thể thêm dữ liệu thủ công hoặc dùng AI Vạn Năng (Gemini) để tự động soạn tài liệu ôn tập vào SQLite.</p>
                    </div>
                </div>

                <!-- Admin Tabs -->
                <div class="admin-tabs" style="display: flex; gap: 8px; margin-bottom: 24px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px; overflow-x: auto;">
                    <button class="tab-btn active" data-tab="tab-ai-universal"><i class="fa-solid fa-wand-magic-sparkles text-purple"></i> ⚡ AI Vạn Năng</button>
                    <button class="tab-btn" data-tab="tab-subject">Môn học</button>
                    <button class="tab-btn" data-tab="tab-topic">Chủ đề</button>
                    <button class="tab-btn" data-tab="tab-flashcard">Flashcard (Thủ công)</button>
                    <button class="tab-btn" data-tab="tab-quiz">Trắc nghiệm (Thủ công)</button>
                </div>

                <!-- Feedback Toast Alert -->
                <div id="admin-alert" style="display: none; padding: 16px 20px; border-radius: var(--radius-md); margin-bottom: 24px; font-weight: 600; text-align: center; font-size: 15px; box-shadow: var(--shadow-sm);"></div>

                <!-- TAB 1: [NEW] AI UNIVERSAL GENERATOR -->
                <div class="tab-content" id="tab-ai-universal">
                    <div class="workspace-main glowing-card" style="padding: 30px; border-radius: var(--radius-lg);">
                        <h3 style="margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                            <i class="fa-solid fa-wand-magic-sparkles text-purple" style="font-size: 20px;"></i>
                            Trình tạo nội dung AI Vạn năng (Gemini)
                        </h3>
                        <p style="color: var(--text-secondary); font-size: 13px; line-height: 1.6; margin-bottom: 24px;">
                            Chỉ cần mô tả bằng tiếng Việt những gì bạn muốn tạo (bài học lý thuyết, câu hỏi trắc nghiệm, thẻ ghi nhớ flashcards hoặc kết hợp cả 3). AI sẽ phân tích cú pháp và tự động soạn thảo rồi lưu trực tiếp vào cơ sở dữ liệu SQLite mà **không giới hạn số lượng**.
                        </p>
                        
                        <form id="form-ai-universal">
                            <div class="form-group" style="margin-bottom: 18px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px; font-size: 14px;">Môn học *</label>
                                    <select id="ai-univ-subj-select" required
                                            style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                        <option value="">-- Chọn môn học --</option>
                                        ${subjects.map(s => `<option value="${s.id}">${s.title}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px; font-size: 14px;">Chủ đề</label>
                                    <select id="ai-univ-topic-select"
                                            style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                        <option value="">-- Tạo chủ đề mới bằng AI (Hoặc chọn sẵn) --</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-group" style="margin-bottom: 24px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 8px; font-size: 14px;">Bạn muốn tạo nội dung học tập gì? *</label>
                                <textarea id="ai-univ-prompt" required rows="6"
                                          placeholder="Ví dụ gợi ý:&#10;- Tạo 10 thẻ ghi nhớ flashcard từ vựng và 5 câu trắc nghiệm ôn tập về chủ đề Async/Await.&#10;- Hãy viết một bài học lý thuyết về Flexbox, đồng thời tạo luôn 3 câu hỏi trắc nghiệm đi kèm.&#10;- Tạo 15 từ vựng TOEIC công sở kèm phiên âm và ví dụ dịch tiếng Việt."
                                          style="width: 100%; padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); font-family: inherit; font-size: 14px; line-height: 1.6; outline: none;"></textarea>
                            </div>

                            <button type="submit" id="btn-ai-univ-submit" class="btn-action sparkle-btn" 
                                    style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 800; font-size: 14px; height: 46px; border-radius: var(--radius-md); cursor: pointer;">
                                <i class="fa-solid fa-wand-magic-sparkles"></i>
                                <span id="btn-ai-univ-text">Bắt đầu Soạn thảo Vạn năng</span>
                            </button>
                        </form>
                    </div>
                </div>

                <!-- TAB 2: ADD SUBJECT -->
                <div class="tab-content" id="tab-subject" style="display: none;">
                    <div class="workspace-main glowing-card" style="padding: 30px; border-radius: var(--radius-lg);">
                        <h3 style="margin-bottom: 20px;"><i class="fa-solid fa-plus text-purple"></i> Thêm Môn học Mới</h3>
                        <form id="form-subject">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Mã định danh môn học (ID) *</label>
                                <input type="text" id="subj-id" placeholder="Ví dụ: vatly, hoa_hoc, ielts..." required 
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                <small style="color: var(--text-muted); display: block; margin-top: 4px;">Viết liền không dấu, không dấu cách, dùng làm khóa chính.</small>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Tên môn học *</label>
                                <input type="text" id="subj-title" placeholder="Ví dụ: Vật lý, Hóa học..." required
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Mô tả ngắn</label>
                                <textarea id="subj-desc" placeholder="Mô tả nội dung môn học..." rows="3"
                                          style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); font-family: inherit; outline: none;"></textarea>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Icon FontAwesome</label>
                                <input type="text" id="subj-icon" placeholder="Ví dụ: fa-atom, fa-flask, fa-globe..." value="fa-book"
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px;">Màu sắc chủ đạo (Color)</label>
                                    <input type="text" id="subj-color" placeholder="Ví dụ: hsl(250, 85%, 60%)" value="hsl(250, 85%, 60%)"
                                           style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                </div>
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px;">Màu nền nhạt (Light BG)</label>
                                    <input type="text" id="subj-bg-light" placeholder="Ví dụ: rgba(99, 102, 241, 0.12)" value="rgba(99, 102, 241, 0.12)"
                                           style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                </div>
                            </div>
                            <button type="submit" class="btn-action sparkle-btn" style="width: 100%; height: 42px; border-radius: var(--radius-md);">Tạo môn học</button>
                        </form>
                    </div>
                </div>

                <!-- TAB 3: ADD TOPIC -->
                <div class="tab-content" id="tab-topic" style="display: none;">
                    <div class="workspace-main glowing-card" style="padding: 30px; border-radius: var(--radius-lg);">
                        <h3 style="margin-bottom: 20px;"><i class="fa-solid fa-plus text-purple"></i> Thêm Chủ đề Ôn tập</h3>
                        <form id="form-topic">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Thuộc môn học *</label>
                                <select id="topic-subj-select" required
                                        style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                    <option value="">-- Chọn môn học --</option>
                                    ${subjects.map(s => `<option value="${s.id}">${s.title}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Mã định danh chủ đề (ID) *</label>
                                <input type="text" id="topic-id" placeholder="Ví dụ: toeic_part5, python_list..." required
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Tên chủ đề *</label>
                                <input type="text" id="topic-title" placeholder="Ví dụ: Ngữ pháp TOEIC Part 5..." required
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 24px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Mô tả chủ đề</label>
                                <textarea id="topic-desc" placeholder="Tóm tắt nội dung chủ đề..." rows="3"
                                          style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); font-family: inherit; outline: none;"></textarea>
                            </div>
                            <button type="submit" class="btn-action sparkle-btn" style="width: 100%; height: 42px; border-radius: var(--radius-md);">Tạo chủ đề</button>
                        </form>
                    </div>
                </div>

                <!-- TAB 4: ADD FLASHCARD -->
                <div class="tab-content" id="tab-flashcard" style="display: none;">
                    <div class="workspace-main glowing-card" style="padding: 30px; border-radius: var(--radius-lg);">
                        <h3 style="margin-bottom: 20px;"><i class="fa-solid fa-plus text-purple"></i> Thêm Thẻ ghi nhớ Flashcard</h3>
                        <form id="form-flashcard">
                            <div class="form-group" style="margin-bottom: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px;">Môn học *</label>
                                    <select id="fc-subj-select" required
                                            style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                        <option value="">-- Chọn môn học --</option>
                                        ${subjects.map(s => `<option value="${s.id}">${s.title}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px;">Chủ đề *</label>
                                    <select id="fc-topic-select" required disabled
                                            style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                        <option value="">-- Chọn chủ đề --</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Mặt trước (Từ/Khái niệm) *</label>
                                <input type="text" id="fc-front" placeholder="Ví dụ: Ubiquitous" required
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Phát âm Pinyin (Dành cho tiếng Trung - không bắt buộc)</label>
                                <input type="text" id="fc-pinyin" placeholder="Ví dụ: xièxie"
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Mặt sau (Định nghĩa/Nghĩa dịch) *</label>
                                <input type="text" id="fc-back" placeholder="Ví dụ: Phổ biến, có mặt khắp nơi" required
                                       style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                            </div>
                            <div class="form-group" style="margin-bottom: 24px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Ví dụ áp dụng</label>
                                <textarea id="fc-example" placeholder="Ví dụ: Smartphones have become ubiquitous." rows="2"
                                          style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); font-family: inherit; outline: none;"></textarea>
                            </div>
                            <button type="submit" class="btn-action sparkle-btn" style="width: 100%; height: 42px; border-radius: var(--radius-md);">Thêm thẻ Flashcard</button>
                        </form>
                    </div>
                </div>

                <!-- TAB 5: ADD QUIZ -->
                <div class="tab-content" id="tab-quiz" style="display: none;">
                    <div class="workspace-main glowing-card" style="padding: 30px; border-radius: var(--radius-lg);">
                        <h3 style="margin-bottom: 20px;"><i class="fa-solid fa-plus text-purple"></i> Thêm Câu hỏi Trắc nghiệm</h3>
                        <form id="form-quiz">
                            <div class="form-group" style="margin-bottom: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px;">Môn học *</label>
                                    <select id="qz-subj-select" required
                                            style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                        <option value="">-- Chọn môn học --</option>
                                        ${subjects.map(s => `<option value="${s.id}">${s.title}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; font-weight: 700; margin-bottom: 6px;">Chủ đề *</label>
                                    <select id="qz-topic-select" required disabled
                                            style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                        <option value="">-- Chọn chủ đề --</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Nội dung câu hỏi *</label>
                                <textarea id="qz-question" placeholder="Nhập câu hỏi trắc nghiệm..." required rows="3"
                                          style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); font-family: inherit; outline: none;"></textarea>
                            </div>
                            
                            <!-- Options -->
                            <div style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 8px;">Các phương án lựa chọn *</label>
                                <div style="display: flex; flex-direction: column; gap: 8px;">
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-weight: bold; width: 20px;">A</span>
                                        <input type="text" class="qz-opt-input" required placeholder="Phương án A" style="flex:1; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                    </div>
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-weight: bold; width: 20px;">B</span>
                                        <input type="text" class="qz-opt-input" required placeholder="Phương án B" style="flex:1; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                    </div>
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-weight: bold; width: 20px;">C</span>
                                        <input type="text" class="qz-opt-input" required placeholder="Phương án C" style="flex:1; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                    </div>
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-weight: bold; width: 20px;">D</span>
                                        <input type="text" class="qz-opt-input" required placeholder="Phương án D" style="flex:1; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                    </div>
                                </div>
                            </div>

                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Đáp án đúng *</label>
                                <select id="qz-answer" required
                                        style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); outline: none;">
                                    <option value="">-- Chọn đáp án đúng --</option>
                                    <option value="0">Phương án A</option>
                                    <option value="1">Phương án B</option>
                                    <option value="2">Phương án C</option>
                                    <option value="3">Phương án D</option>
                                </select>
                            </div>

                            <div class="form-group" style="margin-bottom: 24px;">
                                <label style="display: block; font-weight: 700; margin-bottom: 6px;">Lời giải giải thích</label>
                                <textarea id="qz-explanation" placeholder="Giải thích vì sao đáp án đó đúng..." rows="3"
                                          style="width: 100%; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-card); color: var(--text-primary); font-family: inherit; outline: none;"></textarea>
                            </div>

                            <button type="submit" class="btn-action sparkle-btn" style="width: 100%; height: 42px; border-radius: var(--radius-md);">Thêm câu hỏi</button>
                        </form>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
        setupAdminEvents(container);

    } catch (e) {
        console.error("Lỗi giao diện admin:", e);
        container.innerHTML = `
            <div class="container" style="text-align: center; padding: 40px 0;">
                <h2>Lỗi tải màn hình quản trị.</h2>
                <p>Không kết nối được tới Backend Server. Hãy chắc chắn backend đã chạy.</p>
                <button class="btn-action btn-action-primary" style="margin-top: 20px;" id="btn-admin-err">Quay lại</button>
            </div>
        `;
        document.getElementById("btn-admin-err").addEventListener("click", () => navigateTo("dashboard"));
    }
}

/**
 * Setup events inside Admin screen
 */
function setupAdminEvents(container) {
    const backBtn = document.getElementById("btn-admin-back");
    const tabBtns = container.querySelectorAll(".tab-btn");
    const tabContents = container.querySelectorAll(".tab-content");
    const alertBox = document.getElementById("admin-alert");

    // Back to dashboard
    backBtn.addEventListener("click", () => navigateTo("dashboard"));

    // Tab switching logic
    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.style.display = "none");

            btn.classList.add("active");
            const activeTabId = btn.getAttribute("data-tab");
            document.getElementById(activeTabId).style.display = "block";
            
            // Clear alert box on tab change
            alertBox.style.display = "none";
        });
    });

    // Helper to display result messages
    function showAlert(msg, type = "success") {
        alertBox.innerHTML = msg;
        alertBox.style.display = "block";
        if (type === "success") {
            alertBox.style.background = "var(--success-light)";
            alertBox.style.color = "var(--success)";
            alertBox.style.border = "1px solid var(--success)";
        } else {
            alertBox.style.background = "var(--danger-light)";
            alertBox.style.color = "var(--danger)";
            alertBox.style.border = "1px solid var(--danger)";
        }
        
        window.scrollTo({ top: 120, behavior: "smooth" });
    }

    // Dynamic Select helper
    async function updateTopicDropdown(subjSelectId, topicSelectId) {
        const subjSelect = document.getElementById(subjSelectId);
        const topicSelect = document.getElementById(topicSelectId);
        const selectedSubj = subjSelect.value;

        const defaultText = topicSelectId === "ai-univ-topic-select" 
            ? "-- Tạo chủ đề mới bằng AI (Hoặc chọn sẵn) --" 
            : "-- Chọn chủ đề --";
        topicSelect.innerHTML = `<option value="">${defaultText}</option>`;
        
        if (!selectedSubj) {
            // For universal creator, keep it enabled so users can select subject and let AI create topic
            topicSelect.disabled = (topicSelectId !== "ai-univ-topic-select");
            return;
        }

        try {
            const topics = await apiService.getTopics(selectedSubj);
            topics.forEach(t => {
                const opt = document.createElement("option");
                opt.value = t.id;
                opt.textContent = t.title;
                topicSelect.appendChild(opt);
            });
            topicSelect.disabled = false;
        } catch (err) {
            console.error("Lỗi khi tải chủ đề con:", err);
        }
    }

    // Bind dropdown updates
    document.getElementById("fc-subj-select").addEventListener("change", () => updateTopicDropdown("fc-subj-select", "fc-topic-select"));
    document.getElementById("qz-subj-select").addEventListener("change", () => updateTopicDropdown("qz-subj-select", "qz-topic-select"));
    document.getElementById("ai-univ-subj-select").addEventListener("change", () => updateTopicDropdown("ai-univ-subj-select", "ai-univ-topic-select"));

    /* ==========================================================================
       FORM SUBMISSION LOGIC
       ========================================================================== */

    // Form: AI Universal Generator
    const formAIUniversal = document.getElementById("form-ai-universal");
    const btnAIUniversalSubmit = document.getElementById("btn-ai-univ-submit");
    const txtAIUniversalText = document.getElementById("btn-ai-univ-text");

    if (formAIUniversal) {
        formAIUniversal.addEventListener("submit", async (e) => {
            e.preventDefault();

            const subjectId = document.getElementById("ai-univ-subj-select").value;
            const topicId = document.getElementById("ai-univ-topic-select").value;
            const prompt = document.getElementById("ai-univ-prompt").value.trim();

            // Loading UI state
            btnAIUniversalSubmit.disabled = true;
            const originalBtnHTML = btnAIUniversalSubmit.innerHTML;
            btnAIUniversalSubmit.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>AI đang phân tích và sinh các tài liệu học tập...</span>`;
            alertBox.style.display = "none";

            try {
                const res = await apiService.generateUniversalWithAI(subjectId, topicId, prompt);
                
                // Success feedback with details count
                const detailsHTML = `
                    <div style="font-size: 16px; margin-bottom: 6px;">🎉 <strong>Thành công!</strong> ${res.message}</div>
                    <div style="font-size: 13px; opacity: 0.95; display: flex; justify-content: center; gap: 16px; margin-top: 6px;">
                        <span>📘 Bài học: <strong>${res.inserted.lessons}</strong></span>
                        <span>🎴 Flashcard: <strong>${res.inserted.flashcards}</strong></span>
                        <span>📝 Trắc nghiệm: <strong>${res.inserted.quizzes}</strong></span>
                    </div>
                `;
                showAlert(detailsHTML, "success");
                formAIUniversal.reset();
                document.getElementById("ai-univ-topic-select").disabled = true;
            } catch (err) {
                showAlert(`AI Vạn Năng soạn bài thất bại: ${err.message}`, "danger");
            } finally {
                // Restore button UI
                btnAIUniversalSubmit.disabled = false;
                btnAIUniversalSubmit.innerHTML = originalBtnHTML;
            }
        });
    }

    // Form 1: Add Subject
    const formSubject = document.getElementById("form-subject");
    formSubject.addEventListener("submit", async (e) => {
        e.preventDefault();
        const subjectData = {
            id: document.getElementById("subj-id").value.trim(),
            title: document.getElementById("subj-title").value.trim(),
            description: document.getElementById("subj-desc").value.trim(),
            icon: document.getElementById("subj-icon").value.trim(),
            color: document.getElementById("subj-color").value.trim(),
            bg_color_light: document.getElementById("subj-bg-light").value.trim()
        };

        try {
            const res = await apiService.addSubject(subjectData);
            showAlert(res.message, "success");
            formSubject.reset();
            
            // Refresh options in other tabs
            refreshSubjectDropdowns();
        } catch (err) {
            showAlert(`Thêm môn học thất bại: ${err.message}`, "danger");
        }
    });

    // Form 2: Add Topic
    const formTopic = document.getElementById("form-topic");
    formTopic.addEventListener("submit", async (e) => {
        e.preventDefault();
        const topicData = {
            id: document.getElementById("topic-id").value.trim(),
            subjectId: document.getElementById("topic-subj-select").value,
            title: document.getElementById("topic-title").value.trim(),
            description: document.getElementById("topic-desc").value.trim()
        };

        try {
            const res = await apiService.addTopic(topicData);
            showAlert(res.message, "success");
            formTopic.reset();
        } catch (err) {
            showAlert(`Thêm chủ đề thất bại: ${err.message}`, "danger");
        }
    });

    // Form 3: Add Flashcard
    const formFlashcard = document.getElementById("form-flashcard");
    formFlashcard.addEventListener("submit", async (e) => {
        e.preventDefault();
        const flashcardData = {
            topicId: document.getElementById("fc-topic-select").value,
            front: document.getElementById("fc-front").value.trim(),
            pinyin: document.getElementById("fc-pinyin").value.trim() || null,
            back: document.getElementById("fc-back").value.trim(),
            example: document.getElementById("fc-example").value.trim() || null
        };

        try {
            const res = await apiService.addFlashcard(flashcardData);
            showAlert(res.message, "success");
            formFlashcard.reset();
            document.getElementById("fc-topic-select").disabled = true;
        } catch (err) {
            showAlert(`Thêm thẻ Flashcard thất bại: ${err.message}`, "danger");
        }
    });

    // Form 4: Add Quiz
    const formQuiz = document.getElementById("form-quiz");
    formQuiz.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const optionInputs = container.querySelectorAll(".qz-opt-input");
        const options = Array.from(optionInputs).map(input => input.value.trim());

        const quizData = {
            topicId: document.getElementById("qz-topic-select").value,
            question: document.getElementById("qz-question").value.trim(),
            options: options,
            answer: parseInt(document.getElementById("qz-answer").value),
            explanation: document.getElementById("qz-explanation").value.trim()
        };

        try {
            const res = await apiService.addQuiz(quizData);
            showAlert(res.message, "success");
            formQuiz.reset();
            document.getElementById("qz-topic-select").disabled = true;
        } catch (err) {
            showAlert(`Thêm câu hỏi thất bại: ${err.message}`, "danger");
        }
    });

    // Helper to pull fresh subjects list and rebuild select options
    async function refreshSubjectDropdowns() {
        try {
            const freshSubjects = await apiService.getSubjects();
            const selects = [
                document.getElementById("topic-subj-select"),
                document.getElementById("fc-subj-select"),
                document.getElementById("qz-subj-select"),
                document.getElementById("ai-univ-subj-select")
            ];

            selects.forEach(sel => {
                if (!sel) return;
                sel.innerHTML = `<option value="">-- Chọn môn học --</option>`;
                freshSubjects.forEach(s => {
                    const opt = document.createElement("option");
                    opt.value = s.id;
                    opt.textContent = s.title;
                    sel.appendChild(opt);
                });
            });
        } catch (err) {
            console.error("Lỗi làm mới danh sách môn học:", err);
        }
    }
}
