/* ==========================================================================
   MOCK DATABASE - ENRICHED & EXPANDED (data.js)
   ========================================================================== */

export const SUBJECTS_DATA = {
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
                        options: ["implement", "implementation", "implemented", "implementing"],
                        answer: 0,
                        explanation: "Sau 'decided to' ở đây cần một động từ nguyên mẫu (infinitive verb) để chỉ mục đích/hành động: 'implement' (thực thi)."
                    },
                    {
                        question: "Please make sure to ________ your application form before the end of this week.",
                        options: ["submitting", "submit", "submission", "submits"],
                        answer: 1,
                        explanation: "Cấu trúc 'to + V-infinitive'. 'submit' là động từ nguyên mẫu có nghĩa là nộp."
                    },
                    {
                        question: "The manager has already ________ our request to hire two new interns.",
                        options: ["approved", "approval", "approve", "approving"],
                        answer: 0,
                        explanation: "Thì hiện tại hoàn thành 'has + V3/V-ed'. Động từ 'approved' ở đây là đúng ngữ pháp và ngữ cảnh."
                    }
                ]
            },
            {
                id: "ielts_vocab",
                title: "Từ vựng IELTS Academic",
                description: "Từ vựng nâng cao học thuật, phân tích biểu đồ và các chủ đề chuyên sâu của kỳ thi IELTS.",
                flashcards: [
                    { front: "Ameliorate", back: "Cải thiện, làm cho tốt hơn", example: "Steps have been taken to ameliorate the working conditions in the factory." },
                    { front: "Exacerbate", back: "Làm trầm trọng thêm, làm tệ đi", example: "The high inflation rate will only exacerbate the economic crisis." },
                    { front: "Ubiquitous", back: "Phổ biến, ở đâu cũng có", example: "Smartphones have become ubiquitous in modern society." },
                    { front: "Corroborate", back: "Xác minh, chứng thực (bằng chứng)", example: "The witness was able to corroborate the suspect's alibi." }
                ],
                quizzes: [
                    {
                        question: "The government has introduced several reforms to ________ the poverty rate in rural areas.",
                        options: ["exacerbate", "ameliorate", "corroborate", "ubiquitous"],
                        answer: 1,
                        explanation: "'Ameliorate' nghĩa là cải thiện/làm tốt hơn. Câu dịch: Chính phủ đã giới thiệu một số cải cách để cải thiện tỷ lệ nghèo ở khu vực nông thôn."
                    },
                    {
                        question: "His careless comments will only ________ the already tense relationship between the two countries.",
                        options: ["ameliorate", "exacerbate", "corroborate", "prove"],
                        answer: 1,
                        explanation: "'Exacerbate' nghĩa là làm trầm trọng thêm, làm xấu đi. Các bình luận bất cẩn sẽ chỉ làm trầm trọng thêm mối quan hệ căng thẳng."
                    },
                    {
                        question: "Plastic waste is now ________, found even in the deepest parts of our oceans.",
                        options: ["ubiquitous", "scarce", "unusual", "limited"],
                        answer: 0,
                        explanation: "'Ubiquitous' nghĩa là có mặt khắp nơi/phổ biến. Rác thải nhựa giờ đây xuất hiện khắp nơi."
                    }
                ]
            },
            {
                id: "english_grammar",
                title: "Ngữ pháp trọng điểm",
                description: "Tổng ôn các cấu trúc ngữ pháp thông dụng: Câu điều kiện, Mệnh đề quan hệ, Câu bị động.",
                flashcards: [
                    { front: "Present Perfect", back: "Thì hiện tại hoàn thành (S + have/has + V3/ed)", example: "Dùng để nói về trải nghiệm hoặc hành động trong quá khứ kéo dài đến hiện tại." },
                    { front: "Conditional Type 2", back: "Câu điều kiện loại 2 (If + S + V2/ed, S + would + V1)", example: "Giả định một tình huống không có thật ở hiện tại." },
                    { front: "Passive Voice", back: "Câu bị động (S + Be + V3/ed)", example: "Nhấn mạnh vào đối tượng nhận hành động thay vì người thực hiện." }
                ],
                quizzes: [
                    {
                        question: "If I ________ you, I would take that job offer immediately.",
                        options: ["am", "was", "were", "would be"],
                        answer: 2,
                        explanation: "Trong câu điều kiện loại 2 giả định, động từ 'to be' chia là 'were' cho tất cả các ngôi."
                    },
                    {
                        question: "The new highway ________ by the construction crew since last year.",
                        options: ["has been built", "has been being built", "is building", "builds"],
                        answer: 1,
                        explanation: "Thì hiện tại hoàn thành tiếp diễn thể bị động: 'has been being built' biểu thị hành động bị động kéo dài từ quá khứ tới nay."
                    }
                ]
            },
            {
                id: "english_comm",
                title: "Giao tiếp phản xạ",
                description: "Các mẫu câu đàm thoại tiếng Anh thực tế trong nhà hàng, sân bay, du lịch và giao tiếp hàng ngày.",
                flashcards: [
                    { front: "Could you speak more slowly, please?", back: "Bạn có thể nói chậm hơn một chút được không?", example: "Dùng khi bạn không nghe kịp người bản xứ." },
                    { front: "How long does it take?", back: "Mất bao nhiêu lâu?", example: "Dùng để hỏi về thời gian di chuyển hoặc xử lý công việc." },
                    { front: "Keep the change", back: "Cứ giữ lại tiền lẻ (không cần thối lại)", example: "Thường dùng khi thanh toán tiền taxi hoặc tip ở nhà hàng." }
                ],
                quizzes: [
                    {
                        question: "What would you say when paying a taxi driver and you don't need the return coins?",
                        options: ["Keep the change", "Take the money", "No money return", "Give me change"],
                        answer: 0,
                        explanation: "'Keep the change' nghĩa là gửi tài xế luôn số tiền lẻ thừa làm tiền tip."
                    },
                    {
                        question: "Customer: 'How long does it take to get to the airport?' - Driver: '________'",
                        options: ["About 30 minutes, depending on traffic.", "It is 20 dollars.", "Yes, I like the airport.", "The airport is very big."],
                        answer: 0,
                        explanation: "Câu hỏi 'How long...' hỏi về khoảng thời gian, nên câu trả lời thích hợp nhất là 'About 30 minutes...' (Khoảng 30 phút)."
                    }
                ]
            }
        ]
    },
    chinese: {
        id: "chinese",
        title: "Tiếng Trung (汉语)",
        description: "Học chữ Hán HSK từ sơ cấp đến trung cấp, cách phát âm Pinyin và kỹ năng giao tiếp cơ bản.",
        icon: "fa-yin-yang",
        color: "hsl(350, 80%, 55%)",
        bgColorLight: "rgba(244, 63, 94, 0.12)",
        topics: [
            {
                id: "hsk1_vocab",
                title: "Từ vựng HSK 1 - Sơ cấp",
                description: "150 từ vựng cốt lõi đầu tiên để làm quen với Tiếng Trung giao tiếp cơ bản.",
                flashcards: [
                    { front: "谢谢", pinyin: "xièxie", back: "Cảm ơn", example: "谢谢你的帮助！ (Cảm ơn sự giúp đỡ của bạn!)" },
                    { front: "喜欢", pinyin: "xǐhuan", back: "Thích", example: "我喜欢吃中国菜。 (Tôi thích ăn món ăn Trung Quốc.)" },
                    { front: "漂亮", pinyin: "piàoliang", back: "Xinh đẹp", example: "你的衣服真漂亮。 (Quần áo của bạn thật đẹp.)" },
                    { front: "医生", pinyin: "yīshēng", back: "Bác sĩ", example: "他是我们医院的医生。 (Anh ấy là bác sĩ của bệnh viện chúng tôi.)" }
                ],
                quizzes: [
                    {
                        question: "Phiên âm Pinyin chính xác của chữ '谢谢' là gì?",
                        options: ["xièxie", "xiexie", "zhīzhī", "shíshi"],
                        answer: 0,
                        explanation: "谢谢 (Cảm ơn) phiên âm là xièxie (thanh 4 và thanh nhẹ)."
                    },
                    {
                        question: "Chọn nghĩa tiếng Việt đúng của từ '喜欢' (xǐhuan):",
                        options: ["Vui vẻ", "Thích", "Yêu", "Tạm biệt"],
                        answer: 1,
                        explanation: "喜欢 (xǐhuan) có nghĩa là Thích (ví dụ: Thích học tập, thích ăn uống)."
                    }
                ]
            },
            {
                id: "hsk2_vocab",
                title: "Từ vựng HSK 2 - Sơ cấp",
                description: "Mở rộng 150 từ vựng tiếp theo, làm quen với cấu trúc câu phức tạp hơn.",
                flashcards: [
                    { front: "准备", pinyin: "zhǔnbèi", back: "Chuẩn bị", example: "我准备明天去旅游。 (Tôi chuẩn bị ngày mai đi du lịch.)" },
                    { front: "便宜", pinyin: "piányi", back: "Rẻ, giá rẻ", example: "这件衣服很便宜。 (Bộ quần áo này rất rẻ.)" },
                    { front: "运动", pinyin: "yùndòng", back: "Vận động, thể thao", example: "我喜欢跑步运动。 (Tôi thích chạy bộ vận động.)" },
                    { front: "懂", pinyin: "dǒng", back: "Hiểu", example: "老师说的话我听懂了。 (Lời cô giáo nói tôi nghe hiểu rồi.)" }
                ],
                quizzes: [
                    {
                        question: "Điền từ thích hợp: 这部手机不贵，非常 ________。",
                        options: ["便宜", "准备", "运动", "漂亮"],
                        answer: 0,
                        explanation: "Câu viết '这部手机不贵' (Chiếc điện thoại này không đắt) -> Vế sau phải là '非常便宜' (rất rẻ). Đọc là piányi."
                    },
                    {
                        question: "Từ 'Chuẩn bị' viết chữ Hán là gì?",
                        options: ["准备", "谢谢", "运动", "便宜"],
                        answer: 0,
                        explanation: "准备 (zhǔnbèi) nghĩa là chuẩn bị. 运动 là vận động. 便宜 là rẻ."
                    }
                ]
            },
            {
                id: "chinese_comm",
                title: "Tiếng Trung Giao tiếp",
                description: "Các mẫu câu khẩu ngữ hàng ngày: chào hỏi, mua sắm, gọi món tại nhà hàng và hỏi đường.",
                flashcards: [
                    { front: "多少钱？", pinyin: "Duōshao qián?", back: "Bao nhiêu tiền?", example: "这个包多少钱？ (Cái túi này bao nhiêu tiền?)" },
                    { front: "太贵了！", pinyin: "Tài guì le!", back: "Đắt quá!", example: "便宜一点儿吧，太贵了。 (Rẻ một chút đi, đắt quá.)" },
                    { front: "买单 / 结账", pinyin: "Mǎidān / Jiézhàng", back: "Thanh toán (tiền)", example: "服务员，买单！ (Phục vụ ơi, tính tiền!)" }
                ],
                quizzes: [
                    {
                        question: "Khi muốn hỏi giá tiền của một món đồ, bạn sẽ nói mẫu câu nào?",
                        options: ["多少钱？", "你叫什么名字？", "太贵了！", "欢迎光临！"],
                        answer: 0,
                        explanation: "多少钱 (Duōshao qián?) là câu hỏi giá tiêu chuẩn 'Bao nhiêu tiền?'."
                    },
                    {
                        question: "Để gọi phục vụ thanh toán tiền bàn ăn ở nhà hàng, từ nào thường được dùng?",
                        options: ["准备", "漂亮", "买单", "欢迎"],
                        answer: 2,
                        explanation: "买单 (Mǎidān - Mãi đơn) hoặc 结账 (Jiézhàng) nghĩa là thanh toán/tính tiền."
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
                flashcards: [
                    { front: "Closure", back: "Hàm ghi nhớ phạm vi lexical scope chứa nó ngay cả khi được gọi ngoài phạm vi đó.", example: "Thường dùng để đóng gói biến private." },
                    { front: "Promise", back: "Đối tượng đại diện cho sự hoàn thành (hoặc thất bại) của một tác vụ bất đồng bộ.", example: "Có 3 trạng thái: Pending, Fulfilled, Rejected." },
                    { front: "Hoisting", back: "Cơ chế đưa khai báo biến và hàm lên đầu phạm vi chứa nó trước khi thực thi mã.", example: "var thì bị hoisting giá trị undefined, let/const bị đưa vào Temporal Dead Zone (TDZ)." }
                ],
                quizzes: [
                    {
                        question: "Kết quả của biểu thức: typeof null trong JavaScript là gì?",
                        options: ["'null'", "'undefined'", "'object'", "'string'"],
                        answer: 2,
                        explanation: "Đây là một bug lịch sử được giữ lại trong JS: `typeof null` trả về `'object'`."
                    },
                    {
                        question: "Từ khóa nào khai báo biến có phạm vi block-scoped và cho phép gán lại giá trị?",
                        options: ["var", "let", "const", "def"],
                        answer: 1,
                        explanation: "`let` dùng để khai báo biến block-scoped và có thể thay đổi giá trị. `const` cũng block-scoped nhưng không thể gán lại."
                    },
                    {
                        question: "Đâu là phương thức dùng để duyệt qua mọi phần tử mảng và tạo ra một mảng MỚI dựa trên kết quả trả về?",
                        options: ["forEach()", "map()", "filter()", "reduce()"],
                        answer: 1,
                        explanation: "`map()` tạo một mảng mới với các phần tử là kết quả của việc thực thi một hàm lên từng phần tử của mảng cũ."
                    }
                ]
            },
            {
                id: "python",
                title: "Python Programming",
                description: "Luyện các kiến thức cấu trúc dữ liệu List/Dict, Class, OOP, List Comprehension và Decorators.",
                flashcards: [
                    { front: "List Comprehension", back: "Cú pháp ngắn gọn để tạo danh sách mới dựa trên các danh sách hiện có.", example: "[x**2 for x in range(5)] tạo ra [0, 1, 4, 9, 16]" },
                    { front: "Decorator", back: "Hàm nhận một hàm khác làm tham số nhằm mở rộng tính năng của hàm đó mà không cần sửa code gốc.", example: "Thường biểu thị bằng ký tự @ (ví dụ: @classmethod)" },
                    { front: "GIL (Global Interpreter Lock)", back: "Cơ chế khóa trong CPython đảm bảo chỉ một thread được thực thi mã Python tại một thời điểm.", example: "Ảnh hưởng tới hiệu suất khi chạy đa luồng CPU-bound." }
                ],
                quizzes: [
                    {
                        question: "Trong Python, kết quả trả về của biểu thức: 5 // 2 là bao nhiêu?",
                        options: ["2.5", "2", "3", "2.0"],
                        answer: 1,
                        explanation: "Toán tử `//` thực hiện phép chia lấy phần nguyên (floor division). `5 // 2` trả về `2`."
                    },
                    {
                        question: "Làm thế nào để thêm một phần tử vào cuối một List trong Python?",
                        options: ["list.add(item)", "list.append(item)", "list.push(item)", "list.insert(item)"],
                        answer: 1,
                        explanation: "Phương thức `append()` được dùng để thêm một đối tượng vào cuối List. `insert()` dùng để chèn vào vị trí chỉ định."
                    }
                ]
            },
            {
                id: "react",
                title: "React.js Framework",
                description: "Các khái niệm chuyên môn về Components, Props, State, React Hooks (useState, useEffect, useContext).",
                flashcards: [
                    { front: "React Hooks", back: "Tính năng cho phép functional components sử dụng state và các tính năng khác của class components.", example: "useState, useEffect, useRef..." },
                    { front: "Virtual DOM", back: "Bản sao lưu mỏng nhẹ của Real DOM dạng đối tượng javascript để tăng tốc độ render giao diện.", example: "React so sánh Virtual DOM và Real DOM qua quá trình Reconciliation để cập nhật các thay đổi." },
                    { front: "Props", back: "Tham số truyền từ component cha xuống component con, là dữ liệu read-only.", example: "const Child = ({ name }) => { ... }" }
                ],
                quizzes: [
                    {
                        question: "Hook nào dùng để thực hiện các side effects (như gọi API, tương tác DOM trực tiếp) trong React functional component?",
                        options: ["useState", "useEffect", "useMemo", "useCallback"],
                        answer: 1,
                        explanation: "`useEffect` xử lý các side effect sau khi component render hoặc khi các phần phụ thuộc thay đổi."
                    },
                    {
                        question: "Trong React, dữ liệu truyền từ component cha xuống component con được gọi là gì?",
                        options: ["state", "props", "context", "hooks"],
                        answer: 1,
                        explanation: "`props` (properties) là dữ liệu truyền từ ngoài vào component, mang tính chất bất biến (read-only)."
                    }
                ]
            },
            {
                id: "html_css",
                title: "HTML5 & CSS3 Layout",
                description: "Kiểm tra kỹ năng thiết kế layout CSS Grid, Flexbox, Semantic HTML và Responsive Web Design.",
                flashcards: [
                    { front: "Flexbox Layout", back: "Mô hình bố cục 1 chiều (hàng/cột) phân bổ không gian cho các phần tử linh hoạt.", example: "display: flex; justify-content: space-between;" },
                    { front: "CSS Grid Layout", back: "Mô hình bố cục 2 chiều (dòng và cột cùng lúc) để thiết kế giao diện phức tạp.", example: "display: grid; grid-template-columns: repeat(3, 1fr);" },
                    { front: "Semantic HTML", back: "Sử dụng các thẻ HTML có ý nghĩa mô tả rõ nội dung.", example: "<header>, <nav>, <main>, <article>, <footer>" }
                ],
                quizzes: [
                    {
                        question: "Thuộc tính Flexbox nào điều khiển cách căn chỉnh các phần tử con dọc theo TRỤC PHỤ (cross axis)?",
                        options: ["justify-content", "align-items", "flex-direction", "align-content"],
                        answer: 1,
                        explanation: "`align-items` dùng để căn chỉnh dọc trục phụ (cross-axis). `justify-content` dùng để căn dọc trục chính (main-axis)."
                    },
                    {
                        question: "Để thiết kế Web đáp ứng (Responsive Web Design) tương thích nhiều màn hình, kỹ thuật CSS nào là quan trọng nhất?",
                        options: ["CSS Animations", "Media Queries (@media)", "CSS Variables", "Flexbox layouts"],
                        answer: 1,
                        explanation: "Media Queries (`@media`) cho phép áp dụng các khối CSS khác nhau tùy thuộc vào kích thước chiều rộng/cao màn hình thiết bị."
                    }
                ]
            }
        ]
    }
};
