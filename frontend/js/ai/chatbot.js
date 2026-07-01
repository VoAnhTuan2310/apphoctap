/* ==========================================================================
   FLOATING AI CHATBOT LOGIC (chatbot.js)
   ========================================================================== */

import { apiService } from "../api.js";

// DOM Elements
const aiBubble = document.getElementById("ai-chat-bubble");
const aiChatWindow = document.getElementById("ai-chat-window");
const btnCloseChat = document.getElementById("btn-close-chat");
const btnSendChat = document.getElementById("btn-send-chat");
const aiChatInput = document.getElementById("ai-chat-input");
const messagesBox = document.getElementById("ai-chat-messages-box");

// Chat History State (Limited context memory)
let chatHistory = [];

/**
 * Initialize chatbot listeners
 */
function initChatbot() {
    if (!aiBubble || !aiChatWindow) return;

    // Toggle Chat Window
    aiBubble.addEventListener("click", () => {
        aiChatWindow.style.display = "flex";
        aiBubble.style.transform = "scale(0)";
        aiBubble.style.opacity = "0";
        setTimeout(() => {
            aiChatInput.focus();
            scrollToBottom();
        }, 100);
    });

    btnCloseChat.addEventListener("click", () => {
        aiChatWindow.style.display = "none";
        aiBubble.style.transform = "scale(1)";
        aiBubble.style.opacity = "1";
    });

    // Send Message events
    btnSendChat.addEventListener("click", handleSendMessage);
    aiChatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            handleSendMessage();
        }
    });
}

/**
 * Handle sending user message and calling backend API
 */
async function handleSendMessage() {
    const text = aiChatInput.value.trim();
    if (!text) return;

    // Clear input
    aiChatInput.value = "";

    // 1. Render User Message
    appendMessage(text, "user");
    scrollToBottom();

    // 2. Render temporary loading message
    const loaderId = showLoadingIndicator();
    scrollToBottom();

    try {
        // 3. Call AI endpoint on server
        const response = await apiService.chatWithAI(text, chatHistory);
        
        // Remove loading state
        removeLoadingIndicator(loaderId);

        // 4. Render Model Response
        const replyText = response.reply;
        appendMessage(replyText, "model");

        // 5. Save to history
        chatHistory.push({ role: "user", text: text });
        chatHistory.push({ role: "model", text: replyText });

        // Limit memory history to last 10 messages to keep request body lightweight
        if (chatHistory.length > 10) {
            chatHistory = chatHistory.slice(-10);
        }
        
        scrollToBottom();

    } catch (error) {
        removeLoadingIndicator(loaderId);
        appendMessage(`❌ **Lỗi phản hồi từ AI:** ${error.message}`, "model");
        scrollToBottom();
    }
}

/**
 * Append a single message bubble to messages list
 */
function appendMessage(text, sender) {
    const msgDiv = document.createElement("div");
    msgDiv.className = `msg msg-${sender}`;
    
    // Parse simple markdown-like elements (bold **, code backticks `, and newlines \n)
    let parsedText = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/`(.*?)`/g, "<code>$1</code>")
        .replace(/\n/g, "<br>");

    msgDiv.innerHTML = parsedText;
    messagesBox.appendChild(msgDiv);
}

/**
 * Show temporary typewriter/pulsing dot animation
 */
function showLoadingIndicator() {
    const loaderDiv = document.createElement("div");
    const uniqueId = "loader_" + Date.now();
    loaderDiv.id = uniqueId;
    loaderDiv.className = "msg msg-model loading-indicator";
    loaderDiv.innerHTML = `
        <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    messagesBox.appendChild(loaderDiv);
    return uniqueId;
}

/**
 * Remove loading indicator element
 */
function removeLoadingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

/**
 * Auto scroll messages box to bottom
 */
function scrollToBottom() {
    messagesBox.scrollTop = messagesBox.scrollHeight;
}

// Initialize on load
document.addEventListener("DOMContentLoaded", initChatbot);
