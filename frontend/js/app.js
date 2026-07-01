/* ==========================================================================
   MAIN SPA ROUTER & APPLICATION LIFE CYCLE (app.js)
   ========================================================================== */

import { getUserStats, getSavedTheme, saveTheme } from "./storage.js";
import { renderDashboard } from "./components/dashboard.js";
import { renderSubject } from "./components/subject.js";
import { renderQuiz } from "./components/quiz.js";
import { renderResult } from "./components/result.js";
import { renderHistory } from "./components/history.js";
import { renderAdmin } from "./components/admin.js";
import { renderLessons, renderLessonDetail } from "./components/lesson.js";
import { renderSubtopics } from "./components/subtopics.js";
import { renderTopicHub } from "./components/topichub.js";

// Global Application State
export const state = {
    currentScreen: "dashboard",
    screenParams: {}
};

// DOM Elements
const viewContainer = document.getElementById("view-container");
const btnHomeLogo = document.getElementById("btn-home-logo");
const btnHistory = document.getElementById("btn-history");
const btnAdmin = document.getElementById("btn-admin");
const themeToggleBtn = document.getElementById("theme-toggle");
const streakEl = document.getElementById("stat-streak");
const xpEl = document.getElementById("stat-xp");

/**
 * Update the header stats displayed (Streak & XP)
 */
export async function updateHeaderStats() {
    const stats = await getUserStats();
    if (streakEl) streakEl.textContent = stats.streak;
    if (xpEl) xpEl.textContent = stats.xp.toLocaleString();
}

/**
 * Screen router that clears container and calls component renderer
 * @param {string} screen - Name of screen to render 
 * @param {object} params - Parameters to pass to the screen component
 */
export function navigateTo(screen, params = {}) {
    state.currentScreen = screen;
    state.screenParams = params;
    
    // Add page transition fade-out effect quickly, then render
    viewContainer.style.opacity = "0";
    viewContainer.style.transform = "translateY(8px)";
    
    setTimeout(() => {
        // Clear container
        viewContainer.innerHTML = "";
        
        // Render screen based on route
        switch (screen) {
            case "dashboard":
                renderDashboard(viewContainer);
                break;
            case "subject":
                renderSubject(viewContainer, params.subjectId);
                break;
            case "quiz":
                renderQuiz(viewContainer, params.subjectId, params.topicId, params.mode);
                break;
            case "result":
                renderResult(viewContainer, params.quizRecord, params.awardedXP);
                break;
            case "history":
                renderHistory(viewContainer);
                break;
            case "admin":
                renderAdmin(viewContainer);
                break;
            case "lessons":
                renderLessons(viewContainer, params.topicId, params.subjectId);
                break;
            case "lesson-detail":
                renderLessonDetail(viewContainer, params.lessonId, params.topicId, params.subjectId);
                break;
            case "subtopics":
                renderSubtopics(viewContainer, params);
                break;
            case "topic-hub":
                renderTopicHub(viewContainer, params);
                break;
            default:
                console.error(`Không tìm thấy màn hình: ${screen}`);
                renderDashboard(viewContainer);
        }
        
        // Update header stats in case they changed
        updateHeaderStats();
        
        // Scroll to top of window
        window.scrollTo({ top: 0, behavior: "smooth" });
        
        // Fade in
        viewContainer.style.transition = "opacity 0.25s ease, transform 0.25s ease";
        viewContainer.style.opacity = "1";
        viewContainer.style.transform = "translateY(0)";
    }, 150);
}

/**
 * Setup global event listeners
 */
function setupEventListeners() {
    // Go home on logo click
    if (btnHomeLogo) {
        btnHomeLogo.addEventListener("click", () => {
            navigateTo("dashboard");
        });
    }

    // Go to history screen
    if (btnHistory) {
        btnHistory.addEventListener("click", () => {
            navigateTo("history");
        });
    }

    // Go to admin panel
    if (btnAdmin) {
        btnAdmin.addEventListener("click", () => {
            navigateTo("admin");
        });
    }

    // Dark/Light Mode toggle
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            
            document.documentElement.setAttribute("data-theme", newTheme);
            saveTheme(newTheme);
            
            // Change toggle icon
            const icon = themeToggleBtn.querySelector("i");
            if (newTheme === "dark") {
                icon.className = "fa-solid fa-sun";
            } else {
                icon.className = "fa-solid fa-moon";
            }
        });
    }
}

/**
 * Initialize application
 */
function init() {
    // Setup theme from local storage
    const savedTheme = getSavedTheme();
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeToggleBtn) {
        const icon = themeToggleBtn.querySelector("i");
        if (savedTheme === "dark") {
            icon.className = "fa-solid fa-sun";
        } else {
            icon.className = "fa-solid fa-moon";
        }
    }
    
    // Setup basic visual adjustments
    viewContainer.style.opacity = "1";
    viewContainer.style.transform = "translateY(0)";
    
    // Setup listeners
    setupEventListeners();
    
    // Load initial dashboard screen
    navigateTo("dashboard");
}

// Start app on DOM load
document.addEventListener("DOMContentLoaded", init);
