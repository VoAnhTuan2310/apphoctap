/* ==========================================================================
   GEMINI API SERVICE (geminiService.js)
   ========================================================================== */

import dotenv from "dotenv";
import path from "path";

const scriptDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'); // Windows path fix
dotenv.config({ path: path.resolve(scriptDir, "../.env") });

// List of models in priority order for fallback resilience
const MODELS = [
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-flash-lite-latest"
];

/**
 * Helper to make API post request to Gemini
 */
async function executeGeminiRequest(url, body) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    
    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `HTTP status: ${response.status}`);
    }
    
    return await response.json();
}

/**
 * Call Google Gemini API for general scoped chatting (with fallback model support)
 * @param {string} message 
 * @param {array} history 
 */
export async function callGeminiChat(message, history) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        throw new Error("API_KEY_MISSING");
    }

    const SYSTEM_INSTRUCTION = `Bạn là một trợ lý ảo thông minh tích hợp trong ứng dụng đồ án luyện thi EduQuiz. 
Nhiệm vụ của bạn chỉ được giải thích, hỗ trợ học tập các môn học nằm trong đồ án này (bao gồm: Tiếng Anh như từ vựng TOEIC, IELTS, Ngữ pháp; Tiếng Trung như HSK1, HSK2, Giao tiếp; Công nghệ thông tin như JavaScript, Python, React, HTML/CSS) và giải thích các khía cạnh kỹ thuật, cấu trúc thư mục của đồ án này (Node.js, Express, SQLite, SPA Vanilla Javascript).

NẾU người dùng hỏi bất kỳ câu hỏi nào ngoài phạm vi này (ví dụ: thời tiết, công thức nấu ăn, viết code Java/C++, tin tức, giải trí...), bạn hãy TỪ CHỐI LỊCH SỰ và nhắc nhở họ chỉ hỏi các câu hỏi nằm trong phạm vi ôn tập và kỹ thuật của đồ án EduQuiz. Hãy trả lời ngắn gọn, cô đọng, dễ hiểu.`;

    const contents = history.map(item => ({
        role: item.role === "user" ? "user" : "model",
        parts: [{ text: item.text }]
    }));

    contents.push({
        role: "user",
        parts: [{ text: message }]
    });

    let lastError = null;

    // Try models sequentially if one is busy (503) or rate limited (429)
    for (const modelName of MODELS) {
        try {
            console.log(`[AI] Đang thử kết nối qua model: ${modelName}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
            const data = await executeGeminiRequest(url, {
                contents: contents,
                systemInstruction: {
                    parts: [{ text: SYSTEM_INSTRUCTION }]
                }
            });
            const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (replyText) {
                console.log(`[AI] Model ${modelName} phản hồi thành công.`);
                return replyText;
            }
        } catch (err) {
            console.warn(`[AI] Model ${modelName} gặp lỗi: ${err.message}. Đang thử model tiếp theo...`);
            lastError = err;
        }
    }

    throw new Error(lastError ? lastError.message : "Tất cả các model AI hiện tại đều đang bận.");
}

/**
 * Call Google Gemini API to generate structured quiz questions in JSON format (with fallback model support)
 * @param {string} subjectId 
 * @param {string} topicId 
 * @param {string} prompt 
 * @param {number} count 
 */
export async function callGeminiGenerateQuizzes(subjectId, topicId, prompt, count) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        throw new Error("API_KEY_MISSING");
    }

    const generatorPrompt = `Hãy tạo ra đúng ${count} câu hỏi trắc nghiệm khách quan bằng tiếng Việt cho chủ đề có ID là "${topicId}" thuộc môn học "${subjectId}".
Yêu cầu bổ sung của người dùng về nội dung/độ khó câu hỏi: "${prompt || "Không có yêu cầu đặc biệt, tạo tự nhiên"}".

Bạn BẮT BUỘC phải trả về kết quả dưới dạng một MẢNG JSON hợp lệ chứa các đối tượng có cấu trúc chính xác như sau (và không kèm theo bất kỳ văn bản giải thích/markdown nào khác ngoài khối JSON):
[
  {
    "question": "Nội dung câu hỏi trắc nghiệm...",
    "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
    "answer": 0, // chỉ số của phương án đúng (0 cho A, 1 cho B, 2 cho C, 3 cho D)
    "explanation": "Giải thích chi tiết tại sao đáp án đó lại đúng..."
  }
]`;

    let lastError = null;

    for (const modelName of MODELS) {
        try {
            console.log(`[AI] Đang thử sinh câu hỏi qua model: ${modelName}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
            const data = await executeGeminiRequest(url, {
                contents: [{ parts: [{ text: generatorPrompt }] }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            });
            const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (jsonText) {
                console.log(`[AI] Model ${modelName} đã sinh câu hỏi JSON thành công.`);
                return JSON.parse(jsonText.trim());
            }
        } catch (err) {
            console.warn(`[AI] Model ${modelName} sinh câu hỏi thất bại: ${err.message}. Đang thử model tiếp theo...`);
            lastError = err;
        }
    }

    throw new Error(lastError ? lastError.message : "Tất cả các model AI hiện tại đều đang bận.");
}

/**
 * Call Google Gemini API to generate structured flashcards in JSON format (with fallback model support)
 * @param {string} subjectId 
 * @param {string} topicId 
 * @param {string} prompt 
 * @param {number} count 
 */
export async function callGeminiGenerateFlashcards(subjectId, topicId, prompt, count) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        throw new Error("API_KEY_MISSING");
    }

    const generatorPrompt = `Hãy tạo ra đúng ${count} thẻ ghi nhớ Flashcard học tập bằng tiếng Việt cho chủ đề có ID là "${topicId}" thuộc môn học "${subjectId}".
Yêu cầu cụ thể của người dùng về từ vựng, kiến thức cần sinh ra: "${prompt}".

Bạn BẮT BUỘC phải trả về kết quả dưới dạng một MẢNG JSON hợp lệ chứa các đối tượng có cấu trúc chính xác như sau (và không kèm theo bất kỳ văn bản giải thích/markdown nào khác ngoài khối JSON):
[
  {
    "front": "Từ vựng hoặc khái niệm mặt trước...",
    "pinyin": "Phiên âm Pinyin (CHỈ dành cho môn Tiếng Trung, các môn khác bắt buộc trả về null hoặc để trống)...",
    "back": "Nghĩa dịch hoặc giải thích chi tiết mặt sau...",
    "example": "Ví dụ minh họa cách sử dụng từ/khái niệm đó kèm nghĩa dịch sang tiếng Việt..."
  }
]`;

    let lastError = null;

    for (const modelName of MODELS) {
        try {
            console.log(`[AI] Đang thử sinh Flashcards qua model: ${modelName}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
            const data = await executeGeminiRequest(url, {
                contents: [{ parts: [{ text: generatorPrompt }] }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            });
            const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (jsonText) {
                console.log(`[AI] Model ${modelName} đã sinh Flashcards JSON thành công.`);
                return JSON.parse(jsonText.trim());
            }
        } catch (err) {
            console.warn(`[AI] Model ${modelName} sinh Flashcards thất bại: ${err.message}. Đang thử model tiếp theo...`);
            lastError = err;
        }
    }

    throw new Error(lastError ? lastError.message : "Tất cả các model AI hiện tại đều đang bận.");
}

/**
 * Call Google Gemini API to generate a structured lesson in JSON format (with fallback model support)
 * @param {string} subjectId 
 * @param {string} topicId 
 * @param {string} prompt 
 */
export async function callGeminiGenerateLesson(subjectId, topicId, prompt) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        throw new Error("API_KEY_MISSING");
    }

    const generatorPrompt = `Hãy viết một bài học lý thuyết ôn tập chất lượng cao bằng tiếng Việt cho chủ đề có ID là "${topicId}" thuộc môn học "${subjectId}".
Yêu cầu chi tiết về nội dung bài lý thuyết cần viết: "${prompt}".

Bài viết phải được định dạng Markdown chuẩn, bao gồm các tiêu đề lớn nhỏ rõ ràng, phân chia các mục hợp lý, bôi đậm từ khóa quan trọng và cung cấp các khối mã nguồn ví dụ (code blocks) đẹp mắt nếu là bài viết lập trình.

Bạn BẮT BUỘC phải trả về kết quả dưới dạng một Đối tượng JSON hợp lệ duy nhất có cấu trúc chính xác như sau (và không kèm theo bất kỳ văn bản giải thích/markdown nào khác ngoài khối JSON):
{
  "title": "Tiêu đề bài học lý thuyết đầy đủ, trang trọng...",
  "content": "Nội dung bài lý thuyết định dạng Markdown đầy đủ..."
}`;

    let lastError = null;

    for (const modelName of MODELS) {
        try {
            console.log(`[AI] Đang thử sinh bài học lý thuyết qua model: ${modelName}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
            const data = await executeGeminiRequest(url, {
                contents: [{ parts: [{ text: generatorPrompt }] }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            });
            const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (jsonText) {
                console.log(`[AI] Model ${modelName} đã sinh bài học JSON thành công.`);
                return JSON.parse(jsonText.trim());
            }
        } catch (err) {
            console.warn(`[AI] Model ${modelName} sinh bài học thất bại: ${err.message}. Đang thử model tiếp theo...`);
            lastError = err;
        }
    }

    throw new Error(lastError ? lastError.message : "Tất cả các model AI hiện tại đều đang bận.");
}

/**
 * Call Google Gemini API to generate multiple types of learning content in a single structured JSON response
 * @param {string} subjectId 
 * @param {string} topicId 
 * @param {string} prompt 
 */
export async function callGeminiUniversalGenerator(subjectId, topicId, prompt) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        throw new Error("API_KEY_MISSING");
    }

    const generatorPrompt = `Bạn là Trình tạo nội dung học tập vạn năng cho ứng dụng EduQuiz.
Nhiệm vụ của bạn là đọc kỹ yêu cầu sau của người dùng bằng tiếng Việt và sinh ra các tài liệu học tập phù hợp nhất cho chủ đề ôn luyện thuộc môn học có ID là "${subjectId}".

YÊU CẦU CỦA NGƯỜI DÙNG: "${prompt}"
MÃ CHỦ ĐỀ HIỆN TẠI (NẾU CÓ): "${topicId || "Chưa chọn chủ đề, cần tạo mới"}"

Bạn có thể sinh ra đồng thời:
1. Thẻ ghi nhớ Flashcards (từ vựng/khái niệm)
2. Câu hỏi trắc nghiệm Quizzes (câu hỏi, các phương án lựa chọn, chỉ số đáp án đúng 0-3, giải thích chi tiết)
3. Bài đọc lý thuyết Lessons (tiêu đề, nội dung viết chuẩn định dạng Markdown, bao gồm code block có highlight ngôn ngữ nếu là bài IT)

QUY TẮC VỀ CHỦ ĐỀ (TOPIC):
- NẾU người dùng yêu cầu tạo một chủ đề mới trong văn bản yêu cầu của họ, hoặc nếu MÃ CHỦ ĐỀ HIỆN TẠI ở trên là rỗng/chưa có, bạn BẮT BUỘC phải tạo ra đối tượng "newTopic" trong JSON kết quả để mô tả chủ đề mới đó.
- Đối tượng "newTopic" phải có "id" (viết liền không dấu, dùng gạch dưới, ví dụ: "tu_vung_dong_vat"), "title" (Tên đầy đủ của chủ đề, ví dụ: "Từ vựng về Động vật"), và "description" (mô tả tóm tắt nội dung chủ đề).
- Nếu người dùng KHÔNG yêu cầu tạo chủ đề mới và MÃ CHỦ ĐỀ HIỆN TẠI hợp lệ, bạn hãy để "newTopic" là null.

BẤT KỂ người dùng yêu cầu số lượng bao nhiêu hay sự kết hợp nào, bạn BẮT BUỘC phải trả về kết quả dưới dạng một Đối tượng JSON duy nhất có cấu trúc chính xác như sau (các mảng để trống nếu người dùng không yêu cầu loại dữ liệu đó):
{
  "newTopic": {
    "id": "ma_chu_de_viet_lien_khong_dau_snake_case...",
    "title": "Tên chủ đề đầy đủ tiếng Việt...",
    "description": "Mô tả ngắn gọn về chủ đề này..."
  }, // Trả về null nếu không cần tạo chủ đề mới
  "lessons": [
    {
      "title": "Tiêu đề bài viết lý thuyết ngắn gọn, trang trọng...",
      "content": "Nội dung bài học lý thuyết đầy đủ chi tiết định dạng Markdown chuẩn..."
    }
  ],
  "flashcards": [
    {
      "front": "Từ vựng hoặc khái niệm mặt trước...",
      "pinyin": "Phiên âm Pinyin (CHỈ dành cho môn Tiếng Trung, các môn khác bắt buộc trả về null hoặc để trống)...",
      "back": "Nghĩa dịch hoặc giải thích chi tiết mặt sau...",
      "example": "Ví dụ minh họa cách sử dụng kèm dịch nghĩa tiếng Việt..."
    }
  ],
  "quizzes": [
    {
      "question": "Nội dung câu hỏi trắc nghiệm...",
      "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
      "answer": 0, // chỉ số của phương án đúng (0 cho A, 1 cho B, 2 cho C, 3 cho D)
      "explanation": "Giải thích chi tiết tại sao đáp án đó lại đúng..."
    }
  ]
}`;

    let lastError = null;

    for (const modelName of MODELS) {
        try {
            console.log(`[AI] [Universal] Đang thử kết nối qua model: ${modelName}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
            const data = await executeGeminiRequest(url, {
                contents: [{ parts: [{ text: generatorPrompt }] }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            });
            const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (jsonText) {
                console.log(`[AI] [Universal] Model ${modelName} đã sinh JSON thành công.`);
                return JSON.parse(jsonText.trim());
            }
        } catch (err) {
            console.warn(`[AI] [Universal] Model ${modelName} sinh thất bại: ${err.message}. Đang thử model tiếp theo...`);
            lastError = err;
        }
    }

    throw new Error(lastError ? lastError.message : "Tất cả các model AI hiện tại đều đang bận.");
}
