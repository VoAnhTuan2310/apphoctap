/* ==========================================================================
   BACKEND EXPRESS SERVER (server.js)
   ========================================================================== */

import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import path from "path";
import dotenv from "dotenv";
import aiRoutes from "./ai/aiRoutes.js";

const serverDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'); // Windows path fix
dotenv.config({ path: path.resolve(serverDir, ".env") });

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON Parsing
app.use(cors());
app.use(express.json());

// Integrate AI Router
app.use("/api/ai", aiRoutes);

// Resolve path of SQLite database file
const dbPath = path.resolve(serverDir, "../db/database.db");

console.log("Backend đang kết nối tới Database tại:", dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Lỗi khi kết nối SQLite database:", err.message);
    } else {
        console.log("Kết nối SQLite database thành công!");
    }
});

// Helper for db operations
const dbQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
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

const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

/* ==========================================================================
   API ENDPOINTS
   ========================================================================== */

// 1. GET /api/subjects - Get all subjects
app.get("/api/subjects", async (req, res) => {
    try {
        const subjects = await dbQuery("SELECT * FROM subjects");
        res.json(subjects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET /api/subjects/:subjectId/topics - Get topics for a subject (Root topics only)
app.get("/api/subjects/:subjectId/topics", async (req, res) => {
    try {
        const { subjectId } = req.params;
        const topics = await dbQuery("SELECT * FROM topics WHERE subject_id = ? AND parent_id IS NULL", [subjectId]);
        
        // Return full details including items count dynamically
        const topicsWithCounts = await Promise.all(topics.map(async (topic) => {
            const subTopics = await dbQuery("SELECT id FROM topics WHERE parent_id = ?", [topic.id]);
            const hasSubtopics = subTopics.length > 0;
            
            let fcCountTotal = 0;
            let qzCountTotal = 0;
            let lsCountTotal = 0;

            if (hasSubtopics) {
                const subIds = subTopics.map(st => st.id);
                const placeholders = subIds.map(() => "?").join(",");
                
                const fcCount = await dbGet(`SELECT COUNT(*) as count FROM flashcards WHERE topic_id IN (${placeholders})`, subIds);
                const qzCount = await dbGet(`SELECT COUNT(*) as count FROM quizzes WHERE topic_id IN (${placeholders})`, subIds);
                const lsCount = await dbGet(`SELECT COUNT(*) as count FROM lessons WHERE topic_id IN (${placeholders})`, subIds);
                
                fcCountTotal = fcCount.count;
                qzCountTotal = qzCount.count;
                lsCountTotal = lsCount.count;
            } else {
                const fcCount = await dbGet("SELECT COUNT(*) as count FROM flashcards WHERE topic_id = ?", [topic.id]);
                const qzCount = await dbGet("SELECT COUNT(*) as count FROM quizzes WHERE topic_id = ?", [topic.id]);
                const lsCount = await dbGet("SELECT COUNT(*) as count FROM lessons WHERE topic_id = ?", [topic.id]);
                
                fcCountTotal = fcCount.count;
                qzCountTotal = qzCount.count;
                lsCountTotal = lsCount.count;
            }

            return {
                ...topic,
                has_subtopics: hasSubtopics,
                flashcards_count: fcCountTotal,
                quizzes_count: qzCountTotal,
                lessons_count: lsCountTotal
            };
        }));
        
        res.json(topicsWithCounts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2b. GET /api/topics/:topicId/subtopics - Get subtopics for a parent topic
app.get("/api/topics/:topicId/subtopics", async (req, res) => {
    try {
        const { topicId } = req.params;
        const subtopics = await dbQuery("SELECT * FROM topics WHERE parent_id = ?", [topicId]);
        
        // Return details with items count
        const subtopicsWithCounts = await Promise.all(subtopics.map(async (sub) => {
            const fcCount = await dbGet("SELECT COUNT(*) as count FROM flashcards WHERE topic_id = ?", [sub.id]);
            const qzCount = await dbGet("SELECT COUNT(*) as count FROM quizzes WHERE topic_id = ?", [sub.id]);
            const lsCount = await dbGet("SELECT COUNT(*) as count FROM lessons WHERE topic_id = ?", [sub.id]);
            return {
                ...sub,
                flashcards_count: fcCount.count,
                quizzes_count: qzCount.count,
                lessons_count: lsCount.count
            };
        }));
        
        res.json(subtopicsWithCounts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2c. GET /api/topics/:topicId - Get a single topic detail
app.get("/api/topics/:topicId", async (req, res) => {
    try {
        const row = await dbGet("SELECT * FROM topics WHERE id = ?", [req.params.topicId]);
        if (!row) return res.status(404).json({ error: "Chủ đề không tồn tại." });
        res.json(row);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. GET /api/topics/:topicId/flashcards - Get flashcards for a topic
app.get("/api/topics/:topicId/flashcards", async (req, res) => {
    try {
        const { topicId } = req.params;
        const flashcards = await dbQuery("SELECT * FROM flashcards WHERE topic_id = ?", [topicId]);
        res.json(flashcards);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. GET /api/topics/:topicId/quizzes - Get quizzes for a topic
app.get("/api/topics/:topicId/quizzes", async (req, res) => {
    try {
        const { topicId } = req.params;
        const quizzes = await dbQuery("SELECT * FROM quizzes WHERE topic_id = ?", [topicId]);
        
        // Parse options JSON strings back to arrays
        const parsedQuizzes = quizzes.map(q => ({
            ...q,
            options: JSON.parse(q.options)
        }));
        
        res.json(parsedQuizzes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. GET /api/user/stats - Get user stats (XP, Streak)
app.get("/api/user/stats", async (req, res) => {
    try {
        let stats = await dbGet("SELECT * FROM user_stats WHERE id = 'default_user'");
        if (!stats) {
            // Seed default if empty
            await dbRun("INSERT OR IGNORE INTO user_stats (id, streak, xp, last_active_date) VALUES ('default_user', 0, 0, NULL)");
            stats = await dbGet("SELECT * FROM user_stats WHERE id = 'default_user'");
        }
        res.json({
            xp: stats.xp,
            streak: stats.streak,
            lastActiveDate: stats.last_active_date
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. POST /api/user/xp - Add XP and update streak
app.post("/api/user/xp", async (req, res) => {
    try {
        const { xpToAdd } = req.body;
        if (typeof xpToAdd !== "number" || xpToAdd < 0) {
            return res.status(400).json({ error: "Invalid xpToAdd value" });
        }

        let stats = await dbGet("SELECT * FROM user_stats WHERE id = 'default_user'");
        if (!stats) {
            await dbRun("INSERT OR IGNORE INTO user_stats (id, streak, xp, last_active_date) VALUES ('default_user', 0, 0, NULL)");
            stats = await dbGet("SELECT * FROM user_stats WHERE id = 'default_user'");
        }

        let newXP = stats.xp + xpToAdd;
        let newStreak = stats.streak;
        const today = new Date().toDateString();

        if (!stats.last_active_date) {
            newStreak = 1;
        } else {
            const lastDate = new Date(stats.last_active_date).toDateString();
            const diffTime = Math.abs(new Date(today) - new Date(lastDate));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                newStreak += 1;
            } else if (diffDays > 1) {
                newStreak = 1;
            }
        }

        await dbRun(
            "UPDATE user_stats SET xp = ?, streak = ?, last_active_date = ? WHERE id = 'default_user'",
            [newXP, newStreak, today]
        );

        res.json({
            xp: newXP,
            streak: newStreak,
            lastActiveDate: today
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. GET /api/user/history - Get quiz attempt history
app.get("/api/user/history", async (req, res) => {
    try {
        const history = await dbQuery("SELECT * FROM quiz_history ORDER BY timestamp DESC");
        
        // Parse JSON fields in history
        const parsedHistory = history.map(item => ({
            id: item.id,
            subjectId: item.subject_id,
            subjectTitle: item.subject_title,
            topicId: item.topic_id,
            topicTitle: item.topic_title,
            mode: item.mode,
            correctCount: item.correct_count,
            totalCount: item.total_count,
            timeSpent: item.time_spent,
            userAnswers: JSON.parse(item.user_answers),
            timestamp: item.timestamp
        }));

        res.json(parsedHistory);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 8. POST /api/user/history - Save a new quiz history record and reward XP
app.post("/api/user/history", async (req, res) => {
    try {
        const {
            subjectId,
            subjectTitle,
            topicId,
            topicTitle,
            mode,
            correctCount,
            totalCount,
            timeSpent,
            userAnswers,
            questions
        } = req.body;

        const recordId = "res_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5);
        const timestamp = new Date().toISOString();

        // 1. Insert history record
        await dbRun(`
            INSERT INTO quiz_history (
                id, subject_id, subject_title, topic_id, topic_title, 
                mode, correct_count, total_count, time_spent, user_answers, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                recordId, subjectId, subjectTitle, topicId, topicTitle,
                mode, correctCount, totalCount, timeSpent, JSON.stringify(userAnswers), timestamp
            ]
        );

        // 2. Calculate XP
        const baseXP = 10;
        const correctAnswersXP = correctCount * 5;
        const totalXPToAward = baseXP + correctAnswersXP;

        // 3. Update user stats
        let stats = await dbGet("SELECT * FROM user_stats WHERE id = 'default_user'");
        let newXP = stats.xp + totalXPToAward;
        let newStreak = stats.streak;
        const today = new Date().toDateString();

        if (!stats.last_active_date) {
            newStreak = 1;
        } else {
            const lastDate = new Date(stats.last_active_date).toDateString();
            const diffTime = Math.abs(new Date(today) - new Date(lastDate));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                newStreak += 1;
            } else if (diffDays > 1) {
                newStreak = 1;
            }
        }

        await dbRun(
            "UPDATE user_stats SET xp = ?, streak = ?, last_active_date = ? WHERE id = 'default_user'",
            [newXP, newStreak, today]
        );

        // 4. Query full record details to return back to frontend (including questions snapshot)
        const savedRecord = {
            id: recordId,
            subjectId,
            subjectTitle,
            topicId,
            topicTitle,
            mode,
            correctCount,
            totalCount,
            timeSpent,
            userAnswers,
            questions, // Frontend passes this
            timestamp
        };

        res.json({
            record: savedRecord,
            awardedXP: totalXPToAward,
            stats: {
                xp: newXP,
                streak: newStreak,
                lastActiveDate: today
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 9. POST /api/subjects - Add a new subject
app.post("/api/subjects", async (req, res) => {
    try {
        const { id, title, description, icon, color, bg_color_light } = req.body;
        if (!id || !title) return res.status(400).json({ error: "Thiếu id hoặc tiêu đề môn học." });
        await dbRun(
            "INSERT INTO subjects (id, title, description, icon, color, bg_color_light) VALUES (?, ?, ?, ?, ?, ?)",
            [id, title, description || "", icon || "fa-book", color || "hsl(250, 85%, 60%)", bg_color_light || "rgba(99, 102, 241, 0.12)"]
        );
        res.json({ success: true, message: "Đã thêm môn học thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 10. POST /api/topics - Add a new topic
app.post("/api/topics", async (req, res) => {
    try {
        const { id, subjectId, title, description } = req.body;
        if (!id || !subjectId || !title) return res.status(400).json({ error: "Thiếu id, subjectId hoặc tiêu đề chủ đề." });
        await dbRun(
            "INSERT INTO topics (id, subject_id, title, description) VALUES (?, ?, ?, ?)",
            [id, subjectId, title, description || ""]
        );
        res.json({ success: true, message: "Đã thêm chủ đề thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 11. POST /api/flashcards - Add a new flashcard
app.post("/api/flashcards", async (req, res) => {
    try {
        const { topicId, front, pinyin, back, example } = req.body;
        if (!topicId || !front || !back) return res.status(400).json({ error: "Thiếu topicId, mặt trước hoặc mặt sau của thẻ." });
        await dbRun(
            "INSERT INTO flashcards (topic_id, front, pinyin, back, example) VALUES (?, ?, ?, ?, ?)",
            [topicId, front, pinyin || null, back, example || null]
        );
        res.json({ success: true, message: "Đã thêm thẻ ghi nhớ thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 12. POST /api/quizzes - Add a new quiz question
app.post("/api/quizzes", async (req, res) => {
    try {
        const { topicId, question, options, answer, explanation } = req.body;
        if (!topicId || !question || !options || answer === undefined) {
            return res.status(400).json({ error: "Thiếu thông tin câu hỏi, các lựa chọn hoặc đáp án đúng." });
        }
        await dbRun(
            "INSERT INTO quizzes (topic_id, question, options, answer, explanation) VALUES (?, ?, ?, ?, ?)",
            [topicId, question, JSON.stringify(options), answer, explanation || null]
        );
        res.json({ success: true, message: "Đã thêm câu hỏi trắc nghiệm thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 13. GET /api/topics/:topicId/lessons - Get all lessons for a topic
app.get("/api/topics/:topicId/lessons", async (req, res) => {
    try {
        const rows = await dbQuery("SELECT * FROM lessons WHERE topic_id = ? ORDER BY order_index ASC", [req.params.topicId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 14. GET /api/lessons/:lessonId - Get lesson detail
app.get("/api/lessons/:lessonId", async (req, res) => {
    try {
        const row = await dbGet("SELECT * FROM lessons WHERE id = ?", [req.params.lessonId]);
        if (!row) return res.status(404).json({ error: "Bài học không tồn tại." });
        res.json(row);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 15. POST /api/lessons - Add a new lesson manually
app.post("/api/lessons", async (req, res) => {
    try {
        const { id, topicId, title, content, orderIndex = 0 } = req.body;
        if (!id || !topicId || !title || !content) {
            return res.status(400).json({ error: "Thiếu thông tin bắt buộc (id, topicId, title, content)." });
        }
        await dbRun(
            "INSERT INTO lessons (id, topic_id, title, content, order_index) VALUES (?, ?, ?, ?, ?)",
            [id, topicId, title, content, orderIndex]
        );
        res.json({ success: true, message: "Đã thêm bài học lý thuyết thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 16. DELETE /api/user/data - Clear history and stats
app.delete("/api/user/data", async (req, res) => {
    try {
        await dbRun("DELETE FROM quiz_history");
        await dbRun("UPDATE user_stats SET xp = 0, streak = 0, last_active_date = NULL WHERE id = 'default_user'");
        res.json({ message: "Đã xóa toàn bộ dữ liệu người dùng thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Serve static built frontend files if they exist (Production mode)
const distPath = path.resolve(serverDir, "../frontend/dist");
app.use(express.static(distPath));

// Fallback to serving index.html for client-side routing (Vite SPA)
app.get("*", (req, res, next) => {
    // If it's an API request, do not fallback to index.html
    if (req.path.startsWith("/api/")) {
        return next();
    }
    res.sendFile(path.join(distPath, "index.html"), (err) => {
        if (err) {
            // Silence error in local development if dist folder is not compiled yet
            next();
        }
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Backend Server đang chạy tại: http://localhost:${PORT}`);
});
