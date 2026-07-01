/* ==========================================================================
   DATABASE INITIALIZATION & SEED SCRIPT (init_db.js)
   ========================================================================== */

import sqlite3 from "sqlite3";
import path from "path";
import fs from "fs";

// Resolve path of database file
const scriptDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'); // Windows path fix
const dbPath = path.resolve(scriptDir, "../db/database.db");

// Make sure db directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

console.log("Đang khởi tạo cơ sở dữ liệu SQLite tại:", dbPath);

// Create SQLite instance
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Lỗi khi kết nối database:", err.message);
        process.exit(1);
    }
});

// Import seed data directly to make script self-contained
const SEED_SUBJECTS = {
    english: {
        id: "english",
        title: "Tiếng Anh",
        description: "Luyện thi từ vựng TOEIC, IELTS, ôn tập ngữ pháp trọng điểm và Tiếng Anh giao tiếp phản xạ.",
        icon: "fa-language",
        color: "hsl(250, 85%, 60%)",
        bgColorLight: "rgba(99, 102, 241, 0.12)",
        topics: [
            {
                id: "toeic_vocab",
                title: "Từ vựng TOEIC",
                description: "Từ vựng chuyên dùng trong môi trường doanh nghiệp, công sở và cấu trúc đề thi TOEIC.",
                parent_id: null,
                lessons: [
                    {
                        id: "toeic_vocab_intro",
                        title: "Bài 1: Giới thiệu Từ vựng TOEIC công sở thông dụng",
                        content: `## Tổng quan về từ vựng TOEIC
Trong đề thi TOEIC, từ vựng chủ yếu tập trung vào các tình huống giao tiếp thực tế trong văn phòng, thương mại, tuyển dụng và tài chính. Dưới đây là các động từ cốt lõi cực kỳ phổ biến:

1. **Implement** (động từ): Thi hành, thực thi, áp dụng (chính sách, luật lệ, quy định).
   * *Phát âm:* /ˈɪmplɪment/
   * *Ví dụ:* The management decided to **implement** a new remote working policy next month. (Ban quản lý đã quyết định áp dụng một chính sách làm việc từ xa mới vào tháng tới.)

2. **Submit** (động từ): Nộp, trình, đệ trình (tài liệu, báo cáo, đề xuất).
   * *Phát âm:* /səbˈmɪt/
   * *Ví dụ:* Please **submit** your financial report before Friday afternoon. (Vui lòng nộp báo cáo tài chính của bạn trước chiều thứ Sáu.)

3. **Approve** (động từ): Phê duyệt, đồng ý, chấp thuận.
   * *Phát âm:* /əˈpruːv/
   * *Ví dụ:* The director has already **approved** our budget request. (Giám đốc đã phê duyệt yêu cầu ngân sách của chúng ta.)

### Lời khuyên khi học từ vựng TOEIC:
- Không nên học từ riêng lẻ, hãy học theo **cụm từ (collocations)** hoặc **ví dụ thực tế**.
- Ôn tập lại bằng Flashcards để nhớ mặt chữ và làm Quiz trắc nghiệm để hiểu rõ ngữ pháp bổ ngữ.`
                    }
                ],
                flashcards: [
                    { front: "Implement", back: "Thi hành, thực hiện, áp dụng", example: "We need to implement the new safety rules starting next week." },
                    { front: "Coordinate", back: "Phối hợp, sắp xếp (công việc)", example: "She is hired to coordinate the international marketing campaign." },
                    { front: "Approve", back: "Tán thành, phê duyệt, chấp thuận", example: "The manager has approved the budget for our new project." },
                    { front: "Negotiate", back: "Đàm phán, thương lượng", example: "They managed to negotiate a better pricing with the supplier." },
                    { front: "Submit", back: "Nộp, đệ trình", example: "Please submit your monthly reports by Friday afternoon." }
                ],
                quizzes: [
                    {
                        question: "The committee decided to ________ the new marketing project next month.",
                        options: JSON.stringify(["implement", "implementation", "implemented", "implementing"]),
                        answer: 0,
                        explanation: "Sau 'decided to' ở đây cần một động từ nguyên mẫu (infinitive verb) để chỉ mục đích/hành động: 'implement' (thực thi)."
                    },
                    {
                        question: "Please make sure to ________ your application form before the end of this week.",
                        options: JSON.stringify(["submitting", "submit", "submission", "submits"]),
                        answer: 1,
                        explanation: "Cấu trúc 'to + V-infinitive'. 'submit' là động từ nguyên mẫu có nghĩa là nộp."
                    },
                    {
                        question: "The manager has already ________ our request to hire two new interns.",
                        options: JSON.stringify(["approved", "approval", "approve", "approving"]),
                        answer: 0,
                        explanation: "Thì hiện tại hoàn thành 'has + V3/V-ed'. Động từ 'approved' ở đây là đúng ngữ pháp và ngữ cảnh."
                    }
                ]
            },
            {
                id: "ielts_vocab",
                title: "Từ vựng IELTS Academic",
                description: "Từ vựng nâng cao học thuật, phân tích biểu đồ và các chủ đề chuyên sâu của kỳ thi IELTS.",
                parent_id: null,
                lessons: [
                    {
                        id: "ielts_vocab_tips",
                        title: "Bài 1: Chiến thuật học Từ vựng IELTS nâng cao",
                        content: `## Từ vựng Học thuật (Academic Vocabulary)
Để đạt điểm cao trong kỳ thi IELTS Writing và Speaking, bạn cần sử dụng các từ vựng học thuật mang tính phân tích và khách quan. Dưới đây là các từ vựng tiêu biểu:

1. **Ameliorate** (động từ): Làm tốt hơn, cải thiện (tình trạng xấu).
   * *Đồng nghĩa:* Improve, enhance.
   * *Ví dụ:* Measures were taken to **ameliorate** the traffic congestion in the city center. (Các biện pháp đã được thực hiện nhằm cải thiện tình trạng ùn tắc giao thông ở trung tâm thành phố.)

2. **Exacerbate** (động từ): Làm trầm trọng thêm, làm tệ hơn.
   * *Đồng nghĩa:* Worsen, aggravate.
   * *Ví dụ:* The ongoing pollution will only **exacerbate** the respiratory health issues of citizens. (Sự ô nhiễm tiếp diễn sẽ chỉ làm trầm trọng thêm các vấn đề sức khỏe hô hấp của người dân.)

3. **Ubiquitous** (tính từ): Phổ biến, có mặt ở khắp mọi nơi.
   * *Đồng nghĩa:* Pervasive, widespread.
   * *Ví dụ:* Mobile technology is now **ubiquitous** across the globe. (Công nghệ di động hiện đã phổ biến trên toàn cầu.)

Hãy chú ý ghi chép từ vựng kèm theo **từ loại (noun, verb, adj)** và **ngữ cảnh** để ứng dụng đúng ngữ pháp.`
                    }
                ],
                flashcards: [
                    { front: "Ameliorate", back: "Cải thiện, làm cho tốt hơn", example: "Steps have been taken to ameliorate the working conditions in the factory." },
                    { front: "Exacerbate", back: "Làm trầm trọng thêm, làm tệ đi", example: "The high inflation rate will only exacerbate the economic crisis." },
                    { front: "Ubiquitous", back: "Phổ biến, ở đâu cũng có", example: "Smartphones have become ubiquitous in modern society." },
                    { front: "Corroborate", back: "Xác minh, chứng thực (bằng chứng)", example: "The witness was able to corroborate the suspect's alibi." }
                ],
                quizzes: [
                    {
                        question: "The economic crisis was ________ by the sudden rise in fuel prices.",
                        options: JSON.stringify(["ameliorated", "exacerbated", "corroborated", "ubiquitous"]),
                        answer: 1,
                        explanation: "Ngữ cảnh: Cuộc khủng hoảng kinh tế bị làm tệ thêm (exacerbated) bởi sự tăng giá nhiên liệu đột ngột."
                    }
                ]
            },
            {
                id: "english_topics",
                title: "Từ vựng Tiếng Anh theo chủ đề",
                description: "Tổng hợp các từ vựng tiếng Anh thông dụng, được phân loại theo từng chủ đề cụ thể như gia đình, màu sắc, cảm xúc.",
                parent_id: null
            },
            {
                id: "eng_family",
                title: "Gia đình",
                description: "Các từ vựng về mối quan hệ gia đình và xưng hô thông dụng.",
                parent_id: "english_topics",
                flashcards: [
                    { front: "Father", back: "Bố, cha", example: "My father is a doctor." },
                    { front: "Mother", back: "Mẹ", example: "Her mother is an artist." },
                    { front: "Sibling", back: "Anh chị em ruột", example: "Do you have any siblings?" },
                    { front: "Spouse", back: "Vợ hoặc chồng", example: "Employees are encouraged to bring their spouses to the party." }
                ],
                quizzes: [
                    {
                        question: "What is the English word for 'Anh chị em ruột'?",
                        options: JSON.stringify(["Sibling", "Parent", "Cousin", "Uncle"]),
                        answer: 0,
                        explanation: "'Sibling' là từ chỉ chung cho cả anh trai, chị gái, em trai hoặc em gái ruột."
                    }
                ]
            },
            {
                id: "eng_colors",
                title: "Màu sắc",
                description: "Các màu sắc cơ bản và nâng cao trong tiếng Anh.",
                parent_id: "english_topics",
                flashcards: [
                    { front: "Crimson", back: "Màu đỏ thẫm", example: "The autumn leaves turned crimson." },
                    { front: "Turquoise", back: "Màu xanh ngọc lam", example: "The sea was a beautiful turquoise color." },
                    { front: "Magenta", back: "Màu đỏ tím, đỏ cánh sen", example: "The printer uses cyan, magenta, yellow and black ink." }
                ],
                quizzes: [
                    {
                        question: "Which word represents a bluish-green color?",
                        options: JSON.stringify(["Crimson", "Magenta", "Turquoise", "Amber"]),
                        answer: 2,
                        explanation: "'Turquoise' là màu xanh ngọc lam (xanh pha lam và lục)."
                    }
                ]
            }
        ]
    },
    chinese: {
        id: "chinese",
        title: "Tiếng Trung HSK",
        description: "Luyện thi từ vựng chữ Hán HSK 1 - HSK 4, phiên âm Pinyin và các mẫu câu giao tiếp khẩu ngữ.",
        icon: "fa-language",
        color: "hsl(350, 85%, 55%)",
        bgColorLight: "rgba(239, 68, 68, 0.12)",
        topics: [
            {
                id: "hsk1_vocab",
                title: "Từ vựng HSK 1",
                description: "150 từ vựng cơ bản nhất dành cho người mới bắt đầu học Tiếng Trung HSK 1.",
                parent_id: null,
                lessons: [
                    {
                        id: "hsk1_grammar_basic",
                        title: "Bài 1: Cấu trúc câu cơ bản và đại từ nhân xưng trong HSK 1",
                        content: `## 1. Đại từ nhân xưng cơ bản:
Trong tiếng Trung HSK 1, ba đại từ nhân xưng cơ bản nhất cần ghi nhớ:
- **我** (wõ): Tôi, tớ
- **你** (nĩ): Bạn, cậu
- **他** / **她** (tā): Anh ấy / Cô ấy

## 2. Cấu trúc câu khẳng định với "是" (shì - là):
Cú pháp câu là: **Chủ ngữ + 是 + Danh từ**
*Ví dụ:*
- **我是学生。** (Wǒ shì xuésheng.) -> Tôi là học sinh.
- **他是老师。** (Tā shì lǎoshī.) -> Ông ấy là giáo viên.

## 3. Câu hỏi với trợ từ "吗" (ma - không?):
Thêm **吗** vào cuối câu trần thuật để tạo câu hỏi Có/Không.
*Ví dụ:*
- **你好 ma？** (Nǐ hǎo ma?) -> Bạn khỏe không?
- **她是老师吗？** (Tā shì lǎoshī ma?) -> Cô ấy là giáo viên phải không?`
                    }
                ],
                flashcards: [
                    { front: "谢谢", pinyin: "xièxie", back: "Cảm ơn", example: "谢谢你的 giúp đỡ. (Cảm ơn sự giúp đỡ của bạn.)" },
                    { front: "再见", pinyin: "zàijiàn", back: "Tạm biệt", example: "老师，再见！ (Thầy cô ơi, tạm biệt!)" },
                    { front: "医生", pinyin: "yīshēng", back: "Bác sĩ", example: "我爸爸是医生. (Bố tôi là bác sĩ.)" },
                    { front: "漂亮", pinyin: "piàoliang", back: "Xinh đẹp, đẹp đẽ", example: "你的衣服很漂亮. (Quần áo của bạn rất đẹp.)" }
                ],
                quizzes: [
                    {
                        question: "Từ 'Cảm ơn' trong tiếng Trung phát âm và viết chữ Hán là gì?",
                        options: JSON.stringify(["谢谢 (xièxie)", "再见 (zàijiàn)", "你好 (nǐhǎo)", "高兴 (gāoxìng)"]),
                        answer: 0,
                        explanation: "谢谢 (xièxie) nghĩa là cảm ơn. 再见 là tạm biệt, 你好 là xin chào."
                    }
                ]
            }
        ]
    },
    it: {
        id: "it",
        title: "Công nghệ thông tin (IT)",
        description: "Luyện trắc nghiệm kiến thức chuyên sâu các ngôn ngữ lập trình JavaScript, Python, React và HTML/CSS.",
        icon: "fa-code",
        color: "hsl(180, 85%, 40%)",
        bgColorLight: "rgba(13, 148, 136, 0.12)",
        topics: [
            {
                id: "javascript",
                title: "JavaScript (JS)",
                description: "Khám phá chuyên sâu về ES6+, cơ chế bất đồng bộ (Promises, Async/Await), Scope và Closure.",
                parent_id: null,
                lessons: [
                    {
                        id: "js_promises_intro",
                        title: "Bài 1: Tìm hiểu về Promise trong JavaScript",
                        content: `## Khái niệm về Promise trong JS
**Promise** là một cơ chế được giới thiệu trong phiên bản ES6 giúp chúng ta quản lý các tác vụ bất đồng bộ (Asynchronous) một cách trực quan, tránh gặp hiện tượng **Callback Hell** nguy hiểm.

Một Promise đại diện cho một tác vụ chưa hoàn thành ở hiện tại nhưng sẽ có kết quả trả về trong tương lai.

### 3 Trạng thái của một Promise:
1. **Pending** (Đang chờ): Tác vụ bất đồng bộ đang thực thi, chưa có kết quả thành công hay thất bại.
2. **Fulfilled** (Thành công): Tác vụ hoàn thành xuất sắc, kích hoạt gọi hàm \`resolve()\` để trả về dữ liệu.
3. **Rejected** (Thất bại): Tác vụ xảy ra lỗi hoặc bị từ chối, kích hoạt gọi hàm \`reject()\` để trả về thông tin lỗi.

### Cú pháp khởi tạo cơ bản:
\`\`\`javascript
const fetchData = new Promise((resolve, reject) => {
    let success = true; // Giả lập trạng thái gọi API
    setTimeout(() => {
        if (success) {
            resolve("Tải dữ liệu thành công!");
        } else {
            reject("Lỗi kết nối máy chủ.");
        }
    }, 1000);
});
\`\`\`

Trong bài viết tiếp theo, chúng ta sẽ học cách nâng cấp cú pháp này bằng cách sử dụng \`Async/Await\` để code bất đồng bộ trông giống như đồng bộ.`
                    }
                ],
                flashcards: [
                    { front: "Closure", back: "Hàm ghi nhớ phạm vi lexical scope chứa nó ngay cả khi được gọi ngoài phạm vi đó.", example: "Thường dùng để đóng gói biến private." },
                    { front: "Promise", back: "Đối tượng đại diện cho sự hoàn thành (hoặc thất bại) của một tác vụ bất đồng bộ.", example: "Có 3 trạng thái: Pending, Fulfilled, Rejected." }
                ],
                quizzes: [
                    {
                        question: "Trạng thái ban đầu của một Promise khi tác vụ chưa chạy xong được gọi là gì?",
                        options: JSON.stringify(["pending", "fulfilled", "rejected", "resolved"]),
                        answer: 0,
                        explanation: "Ban đầu Promise sẽ ở trạng thái `pending` (đang chờ), sau đó mới chuyển sang `fulfilled` hoặc `rejected`."
                    }
                ]
            }
        ]
    }
};

db.serialize(() => {
    // Enable Foreign Keys
    db.run("PRAGMA foreign_keys = ON;");

    // 1. Create subjects table
    db.run(`
        CREATE TABLE IF NOT EXISTS subjects (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            icon TEXT,
            color TEXT,
            bg_color_light TEXT
        )
    `);

    // 2. Create topics table (includes parent_id)
    db.run(`
        CREATE TABLE IF NOT EXISTS topics (
            id TEXT PRIMARY KEY,
            subject_id TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            parent_id TEXT,
            FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES topics (id) ON DELETE CASCADE
        )
    `);

    // 3. Create flashcards table
    db.run(`
        CREATE TABLE IF NOT EXISTS flashcards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id TEXT NOT NULL,
            front TEXT NOT NULL,
            pinyin TEXT,
            back TEXT NOT NULL,
            example TEXT,
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
        )
    `);

    // 4. Create quizzes table
    db.run(`
        CREATE TABLE IF NOT EXISTS quizzes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id TEXT NOT NULL,
            question TEXT NOT NULL,
            options TEXT NOT NULL, -- JSON array of strings
            answer INTEGER NOT NULL, -- index of correct option
            explanation TEXT,
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
        )
    `);

    // 5. Create lessons table
    db.run(`
        CREATE TABLE IF NOT EXISTS lessons (
            id TEXT PRIMARY KEY,
            topic_id TEXT NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            order_index INTEGER DEFAULT 0,
            FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE CASCADE
        )
    `);

    // 6. Create user_stats table
    db.run(`
        CREATE TABLE IF NOT EXISTS user_stats (
            id TEXT PRIMARY KEY,
            streak INTEGER DEFAULT 0,
            xp INTEGER DEFAULT 0,
            last_active_date TEXT
        )
    `);

    // 7. Create quiz_history table
    db.run(`
        CREATE TABLE IF NOT EXISTS quiz_history (
            id TEXT PRIMARY KEY,
            subject_id TEXT,
            subject_title TEXT,
            topic_id TEXT,
            topic_title TEXT,
            mode TEXT,
            correct_count INTEGER,
            total_count INTEGER,
            time_spent INTEGER,
            user_answers TEXT, -- JSON array of indices
            timestamp TEXT
        )
    `);

    console.log("Đã tạo đầy đủ các bảng dữ liệu thành công!");

    // Check if subjects already have data to prevent duplicate seeds
    db.get("SELECT COUNT(*) as count FROM subjects", (err, row) => {
        if (err) {
            console.error("Lỗi khi kiểm tra dữ liệu cũ:", err.message);
            return;
        }

        if (row.count > 0) {
            console.log("Cơ sở dữ liệu đã có dữ liệu mẫu. Bỏ qua bước seed dữ liệu.");
            seedDefaultUser();
            return;
        }

        db.serialize(() => {
            console.log("Đang nạp dữ liệu mẫu (Seeding)...");
            
            const insertSubject = db.prepare("INSERT INTO subjects (id, title, description, icon, color, bg_color_light) VALUES (?, ?, ?, ?, ?, ?)");
            const insertTopic = db.prepare("INSERT INTO topics (id, subject_id, title, description, parent_id) VALUES (?, ?, ?, ?, ?)");
            const insertFlashcard = db.prepare("INSERT INTO flashcards (topic_id, front, pinyin, back, example) VALUES (?, ?, ?, ?, ?)");
            const insertQuiz = db.prepare("INSERT INTO quizzes (topic_id, question, options, answer, explanation) VALUES (?, ?, ?, ?, ?)");
            const insertLesson = db.prepare("INSERT INTO lessons (id, topic_id, title, content, order_index) VALUES (?, ?, ?, ?, ?)");

            Object.keys(SEED_SUBJECTS).forEach(subjKey => {
                const subj = SEED_SUBJECTS[subjKey];
                insertSubject.run(subj.id, subj.title, subj.description, subj.icon, subj.color, subj.bgColorLight);

                subj.topics.forEach(topic => {
                    insertTopic.run(topic.id, subj.id, topic.title, topic.description, topic.parent_id || null);

                    if (topic.lessons) {
                        topic.lessons.forEach((ls, idx) => {
                            insertLesson.run(ls.id, topic.id, ls.title, ls.content, idx);
                        });
                    }

                    if (topic.flashcards) {
                        topic.flashcards.forEach(fc => {
                            insertFlashcard.run(topic.id, fc.front, fc.pinyin || null, fc.back, fc.example || null);
                        });
                    }

                    if (topic.quizzes) {
                        topic.quizzes.forEach(qz => {
                            insertQuiz.run(topic.id, qz.question, qz.options, qz.answer, qz.explanation || null);
                        });
                    }
                });
            });

            insertSubject.finalize();
            insertTopic.finalize();
            insertFlashcard.finalize();
            insertQuiz.finalize();
            insertLesson.finalize();

            console.log("Nạp dữ liệu mẫu hoàn tất!");
            seedDefaultUser();
        });
    });
});

function seedDefaultUser() {
    db.run("INSERT OR IGNORE INTO user_stats (id, streak, xp, last_active_date) VALUES ('default_user', 0, 0, NULL)", (err) => {
        if (err) {
            console.error("Lỗi khi tạo user mặc định:", err.message);
        } else {
            console.log("Khởi tạo user_stats mặc định thành công.");
        }
        db.close();
    });
}
