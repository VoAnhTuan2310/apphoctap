/* ==========================================================================
   FRONTEND API SERVICE (api.js)
   ========================================================================== */

const isLocalDevelopment = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
// Use localhost:3000 if loading via Vite Dev Server (port 5173), otherwise use the current URL origin
const API_BASE_URL = isLocalDevelopment && window.location.port === "5173"
    ? "http://localhost:3000/api"
    : `${window.location.origin}/api`;

/**
 * Helper to execute fetch operations safely
 */
async function apiFetch(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Set headers
    
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    const config = {
        ...options,
        headers
    };

    try {
        const response = await fetch(url, config);
        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.error || `HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Fetch Error [${url}]:`, error);
        throw error;
    }
}

export const apiService = {
    /**
     * Get all subjects
     */
    async getSubjects() {
        return await apiFetch("/subjects");
    },

    /**
     * Get topics belonging to a subject
     */
    async getTopics(subjectId) {
        return await apiFetch(`/subjects/${subjectId}/topics`);
    },

    /**
     * Get subtopics belonging to a parent topic
     */
    async getSubtopics(topicId) {
        return await apiFetch(`/topics/${topicId}/subtopics`);
    },

    /**
     * Get details of a single topic
     */
    async getTopicDetail(topicId) {
        return await apiFetch(`/topics/${topicId}`);
    },

    /**
     * Get flashcards for a topic
     */
    async getFlashcards(topicId) {
        return await apiFetch(`/topics/${topicId}/flashcards`);
    },

    /**
     * Get quizzes for a topic
     */
    async getQuizzes(topicId) {
        return await apiFetch(`/topics/${topicId}/quizzes`);
    },

    /**
     * Get current user stats (XP, Streak)
     */
    async getUserStats() {
        return await apiFetch("/user/stats");
    },

    /**
     * Add XP and update streak day
     */
    async addXP(xpToAdd) {
        return await apiFetch("/user/xp", {
            method: "POST",
            body: JSON.stringify({ xpToAdd })
        });
    },

    /**
     * Get quiz history attempts
     */
    async getQuizHistory() {
        return await apiFetch("/user/history");
    },

    /**
     * Save a completed quiz record (which also awards XP)
     */
    async saveQuizResult(quizResult) {
        return await apiFetch("/user/history", {
            method: "POST",
            body: JSON.stringify(quizResult)
        });
    },

    /**
     * Add a new subject
     */
    async addSubject(subject) {
        return await apiFetch("/subjects", {
            method: "POST",
            body: JSON.stringify(subject)
        });
    },

    /**
     * Add a new topic
     */
    async addTopic(topic) {
        return await apiFetch("/topics", {
            method: "POST",
            body: JSON.stringify(topic)
        });
    },

    /**
     * Add a new flashcard
     */
    async addFlashcard(flashcard) {
        return await apiFetch("/flashcards", {
            method: "POST",
            body: JSON.stringify(flashcard)
        });
    },

    /**
     * Add a new quiz question
     */
    async addQuiz(quiz) {
        return await apiFetch("/quizzes", {
            method: "POST",
            body: JSON.stringify(quiz)
        });
    },

    /**
     * Chat with the project-scoped AI Assistant
     */
    async chatWithAI(message, history) {
        return await apiFetch("/ai/chat", {
            method: "POST",
            body: JSON.stringify({ message, history })
        });
    },

    /**
     * Automatically generate and save quizzes using AI
     */
    async generateQuizzesWithAI(subjectId, topicId, prompt, count) {
        return await apiFetch("/ai/generate-quizzes", {
            method: "POST",
            body: JSON.stringify({ subjectId, topicId, prompt, count })
        });
    },

    /**
     * Automatically generate and save flashcards using AI
     */
    async generateFlashcardsWithAI(subjectId, topicId, prompt, count) {
        return await apiFetch("/ai/generate-flashcards", {
            method: "POST",
            body: JSON.stringify({ subjectId, topicId, prompt, count })
        });
    },

    /**
     * Get all lessons of a specific topic
     */
    async getLessons(topicId) {
        return await apiFetch(`/topics/${topicId}/lessons`);
    },

    /**
     * Get a specific lesson detail
     */
    async getLessonDetail(lessonId) {
        return await apiFetch(`/lessons/${lessonId}`);
    },

    /**
     * Automatically generate and save a lesson using AI
     */
    async generateLessonWithAI(subjectId, topicId, prompt) {
        return await apiFetch("/ai/generate-lesson", {
            method: "POST",
            body: JSON.stringify({ subjectId, topicId, prompt })
        });
    },

    /**
     * Automatically generate and save quizzes, flashcards and lessons in one go using AI
     */
    async generateUniversalWithAI(subjectId, topicId, prompt) {
        return await apiFetch("/ai/universal-generator", {
            method: "POST",
            body: JSON.stringify({ subjectId, topicId, prompt })
        });
    },

    /**
     * Reset user stats and clear history
     */
    async clearAllData() {
        return await apiFetch("/user/data", {
            method: "DELETE"
        });
    }
};
