/* ==========================================================================
   AI ROUTER (aiRoutes.js)
   ========================================================================== */

import express from "express";
import sqlite3 from "sqlite3";
import path from "path";
import { callGeminiChat, callGeminiGenerateQuizzes, callGeminiGenerateFlashcards, callGeminiGenerateLesson, callGeminiUniversalGenerator } from "./geminiService.js";

const router = express.Router();

// Resolve path of SQLite database file (nested in backend/ai/ so goes up 2 levels)
const scriptDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'); // Windows path fix
const dbPath = path.resolve(scriptDir, "../../db/database.db");

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("AI Router: Lỗi kết nối database SQLite:", err.message);
    }
});

// Helper database runner
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

const dbGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

// 1. POST /api/ai/chat - Scoped AI Chatbot helper
router.post("/chat", async (req, res) => {
    try {
        const { message, history = [] } = req.body;
        if (!message) return res.status(400).json({ error: "Thiếu nội dung tin nhắn." });

        const replyText = await callGeminiChat(message, history);
        res.json({ reply: replyText });
    } catch (err) {
        if (err.message === "API_KEY_MISSING") {
            return res.json({
                reply: "⚠️ **Cảnh báo từ hệ thống:** Bạn chưa dán khóa API Gemini của mình vào file `backend/.env`! \n\nVui lòng làm theo hướng dẫn sau để kích hoạt Trợ lý AI:\n1. Truy cập **[Google AI Studio](https://aistudio.google.com/)** và lấy khóa API miễn phí.\n2. Mở file `backend/.env` trong thư mục đồ án.\n3. Thay thế dòng `GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE` bằng khóa API của bạn (Ví dụ: `GEMINI_API_KEY=AIzaSy...`).\n4. Lưu file và thử nhắn lại với tôi!"
            });
        }
        console.error("AI Router Chat Error:", err.message);
        res.status(500).json({ error: "Lỗi kết nối tới Gemini API: " + err.message });
    }
});

// 2. POST /api/ai/generate-quizzes - Auto generate and save quizzes in database
router.post("/generate-quizzes", async (req, res) => {
    try {
        const { subjectId, topicId, prompt, count = 5 } = req.body;
        if (!subjectId || !topicId) {
            return res.status(400).json({ error: "Thiếu subjectId hoặc topicId." });
        }

        // Call Gemini generator
        const quizzes = await callGeminiGenerateQuizzes(subjectId, topicId, prompt, count);

        if (!Array.isArray(quizzes) || quizzes.length === 0) {
            throw new Error("Định dạng trả về không phải là mảng câu hỏi hợp lệ.");
        }

        // Insert into SQLite database
        let insertedCount = 0;
        for (const q of quizzes) {
            if (q.question && q.options && q.answer !== undefined) {
                await dbRun(
                    "INSERT INTO quizzes (topic_id, question, options, answer, explanation) VALUES (?, ?, ?, ?, ?)",
                    [topicId, q.question, JSON.stringify(q.options), q.answer, q.explanation || null]
                );
                insertedCount++;
            }
        }

        res.json({ 
            success: true, 
            message: `AI đã tạo thành công và lưu ${insertedCount} câu hỏi trắc nghiệm mới vào Database SQLite!`,
            insertedCount 
        });

    } catch (err) {
        if (err.message === "API_KEY_MISSING") {
            return res.status(400).json({ 
                error: "Vui lòng cấu hình khóa GEMINI_API_KEY trong file `backend/.env` trước khi sử dụng tính năng này!" 
            });
        }
        console.error("AI Router Generate Quizzes Error:", err.message);
        res.status(500).json({ error: "Lỗi tạo câu hỏi AI: " + err.message });
    }
});

// 3. POST /api/ai/generate-flashcards - Auto generate and save flashcards in database
router.post("/generate-flashcards", async (req, res) => {
    try {
        const { subjectId, topicId, prompt, count = 5 } = req.body;
        if (!subjectId || !topicId) {
            return res.status(400).json({ error: "Thiếu subjectId hoặc topicId." });
        }

        // Call Gemini generator
        const flashcards = await callGeminiGenerateFlashcards(subjectId, topicId, prompt, count);

        if (!Array.isArray(flashcards) || flashcards.length === 0) {
            throw new Error("Định dạng trả về không phải là mảng thẻ flashcard hợp lệ.");
        }

        // Insert into SQLite database
        let insertedCount = 0;
        for (const f of flashcards) {
            if (f.front && f.back) {
                await dbRun(
                    "INSERT INTO flashcards (topic_id, front, pinyin, back, example) VALUES (?, ?, ?, ?, ?)",
                    [topicId, f.front, f.pinyin || null, f.back, f.example || null]
                );
                insertedCount++;
            }
        }

        res.json({ 
            success: true, 
            message: `AI đã tạo thành công và nạp ${insertedCount} thẻ ghi nhớ Flashcard mới vào SQLite!`,
            insertedCount 
        });

    } catch (err) {
        if (err.message === "API_KEY_MISSING") {
            return res.status(400).json({ 
                error: "Vui lòng cấu hình khóa GEMINI_API_KEY trong file `backend/.env` trước khi sử dụng tính năng này!" 
            });
        }
        console.error("AI Router Generate Flashcards Error:", err.message);
        res.status(500).json({ error: "Lỗi tạo Flashcards AI: " + err.message });
    }
});

// 4. POST /api/ai/generate-lesson - Auto generate and save a lesson in database
router.post("/generate-lesson", async (req, res) => {
    try {
        const { subjectId, topicId, prompt } = req.body;
        if (!subjectId || !topicId || !prompt) {
            return res.status(400).json({ error: "Thiếu subjectId, topicId hoặc prompt." });
        }

        // Call Gemini generator
        const lesson = await callGeminiGenerateLesson(subjectId, topicId, prompt);

        if (!lesson || !lesson.title || !lesson.content) {
            throw new Error("Không lấy được tiêu đề hoặc nội dung bài học hợp lệ từ AI.");
        }

        const lessonId = `lesson_${Date.now()}`;

        // Insert into SQLite database
        await dbRun(
            "INSERT INTO lessons (id, topic_id, title, content, order_index) VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM lessons WHERE topic_id = ?))",
            [lessonId, topicId, lesson.title, lesson.content, topicId]
        );

        res.json({ 
            success: true, 
            message: `AI đã tự động soạn thảo thành công bài học "${lesson.title}" và lưu vào SQLite!`,
            lessonId 
        });

    } catch (err) {
        if (err.message === "API_KEY_MISSING") {
            return res.status(400).json({ 
                error: "Vui lòng cấu hình khóa GEMINI_API_KEY trong file `backend/.env` trước khi sử dụng tính năng này!" 
            });
        }
        console.error("AI Router Generate Lesson Error:", err.message);
        res.status(500).json({ error: "Lỗi soạn lý thuyết AI: " + err.message });
    }
});

// 5. POST /api/ai/universal-generator - Universal AI Creator nạp SQLite
router.post("/universal-generator", async (req, res) => {
    try {
        const { subjectId, topicId, prompt } = req.body;
        if (!subjectId || !prompt) {
            return res.status(400).json({ error: "Thiếu subjectId hoặc prompt gợi ý." });
        }

        // Call Gemini
        const result = await callGeminiUniversalGenerator(subjectId, topicId, prompt);

        let activeTopicId = topicId;

        // 0. If AI generated a new topic, insert it first
        if (result.newTopic && result.newTopic.id && result.newTopic.title) {
            console.log(`[AI] [Universal] Phát hiện yêu cầu tạo chủ đề mới: ${result.newTopic.title} (ID: ${result.newTopic.id})`);
            await dbRun(
                "INSERT OR IGNORE INTO topics (id, subject_id, title, description) VALUES (?, ?, ?, ?)",
                [result.newTopic.id, subjectId, result.newTopic.title, result.newTopic.description || ""]
            );
            activeTopicId = result.newTopic.id;
        }

        if (!activeTopicId) {
            return res.status(400).json({ 
                error: "Vui lòng chọn một chủ đề sẵn có hoặc ghi rõ yêu cầu tạo chủ đề mới trong ô gợi ý (ví dụ: 'Tạo chủ đề mới tên là...')." 
            });
        }

        let createdLessons = 0;
        let createdFlashcards = 0;
        let createdQuizzes = 0;

        // 1. Process lessons
        if (Array.isArray(result.lessons)) {
            for (const ls of result.lessons) {
                if (ls.title && ls.content) {
                    const lessonId = `lesson_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
                    await dbRun(
                        "INSERT INTO lessons (id, topic_id, title, content, order_index) VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM lessons WHERE topic_id = ?))",
                        [lessonId, activeTopicId, ls.title, ls.content, activeTopicId]
                    );
                    createdLessons++;
                }
            }
        }

        // 2. Process flashcards
        if (Array.isArray(result.flashcards)) {
            for (const fc of result.flashcards) {
                if (fc.front && fc.back) {
                    await dbRun(
                        "INSERT INTO flashcards (topic_id, front, pinyin, back, example) VALUES (?, ?, ?, ?, ?)",
                        [activeTopicId, fc.front, fc.pinyin || null, fc.back, fc.example || null]
                    );
                    createdFlashcards++;
                }
            }
        }

        // 3. Process quizzes
        if (Array.isArray(result.quizzes)) {
            for (const qz of result.quizzes) {
                if (qz.question && Array.isArray(qz.options) && qz.answer !== undefined) {
                    await dbRun(
                        "INSERT INTO quizzes (topic_id, question, options, answer, explanation) VALUES (?, ?, ?, ?, ?)",
                        [activeTopicId, qz.question, JSON.stringify(qz.options), qz.answer, qz.explanation || null]
                    );
                    createdQuizzes++;
                }
            }
        }

        res.json({
            success: true,
            message: result.newTopic 
                ? `AI đã tạo thành công chủ đề mới "${result.newTopic.title}" và nạp vào SQLite: ${createdLessons} bài lý thuyết, ${createdFlashcards} thẻ ghi nhớ, và ${createdQuizzes} câu trắc nghiệm!`
                : `AI đã tạo và nạp thành công vào SQLite: ${createdLessons} bài lý thuyết, ${createdFlashcards} thẻ ghi nhớ, và ${createdQuizzes} câu trắc nghiệm!`,
            inserted: {
                lessons: createdLessons,
                flashcards: createdFlashcards,
                quizzes: createdQuizzes
            }
        });

    } catch (err) {
        if (err.message === "API_KEY_MISSING") {
            return res.status(400).json({ 
                error: "Vui lòng cấu hình khóa GEMINI_API_KEY trong file `backend/.env` trước khi sử dụng tính năng này!" 
            });
        }
        console.error("AI Router Universal Generator Error:", err.message);
        res.status(500).json({ error: "Lỗi AI Vạn năng: " + err.message });
    }
});

export default router;
