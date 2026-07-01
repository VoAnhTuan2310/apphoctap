/* ==========================================================================
   STORAGE PROXY SERVICE (storage.js)
   ========================================================================== */

import { apiService } from "./api.js";

const STORAGE_KEYS = {
    THEME: "eduquiz_theme"
};

/**
 * Retrieve user statistics (Streak, XP, Last active date) from server
 */
export async function getUserStats() {
    try {
        return await apiService.getUserStats();
    } catch (e) {
        console.error("Lỗi khi đọc stats từ server:", e);
        return { streak: 0, xp: 0, lastActiveDate: null };
    }
}

/**
 * Update streak and add XP when user completes an activity
 */
export async function addXP(xpToAdd) {
    try {
        return await apiService.addXP(xpToAdd);
    } catch (e) {
        console.error("Lỗi khi cộng XP lên server:", e);
        return { streak: 0, xp: 0, lastActiveDate: null };
    }
}

/**
 * Retrieve complete history of quiz attempts from server
 */
export async function getQuizHistory() {
    try {
        return await apiService.getQuizHistory();
    } catch (e) {
        console.error("Lỗi khi đọc lịch sử từ server:", e);
        return [];
    }
}

/**
 * Save a new quiz history record on server
 */
export async function saveQuizResult(quizResult) {
    try {
        return await apiService.saveQuizResult(quizResult);
    } catch (e) {
        console.error("Lỗi khi ghi lịch sử vào server:", e);
        return { record: quizResult, stats: {}, awardedXP: 0 };
    }
}

/**
 * Calculate progress percentage for a subject based on completed quizzes
 * @param {string} subjectId 
 * @param {array} history - Quiz history array fetched from server
 * @param {object} subjectData - Subject details including topics
 */
export function getSubjectProgress(subjectId, history, subjectData) {
    if (!subjectData || !subjectData.topics || subjectData.topics.length === 0) return 0;
    if (!history || history.length === 0) return 0;
    
    let totalTopics = subjectData.topics.length;
    let completedTopics = 0;
    
    subjectData.topics.forEach(topic => {
        // Find if this topic has at least one passed quiz in history
        const hasPassed = history.some(item => 
            item.subjectId === subjectId && 
            item.topicId === topic.id && 
            (item.correctCount / item.totalCount) >= 0.5 // 50% or more correct
        );
        if (hasPassed) completedTopics++;
    });
    
    return Math.round((completedTopics / totalTopics) * 100);
}

/**
 * Theme helper (Keep in LocalStorage as it is client-specific preference)
 */
export function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "light";
}

export function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

/**
 * Reset all data on server
 */
export async function clearAllData() {
    try {
        await apiService.clearAllData();
    } catch (e) {
        console.error("Lỗi khi xóa dữ liệu trên server:", e);
    }
}
