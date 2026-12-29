/**
 * Shared UI configuration and prompt starters.
 * MAX_MESSAGE_LENGTH mirrors @Size(max = 2000) on ChatRequest.java.
 */
export const API_ENDPOINTS = {
  chat: '/chat',
  health: '/actuator/health',
};

export const MAX_MESSAGE_LENGTH = 2000;
export const WARNING_LENGTH_THRESHOLD = 1800;
export const STORAGE_KEY = 'cookingsite.chat.conversations.v1';
export const MOBILE_BREAKPOINT_PX = 900;

export const QUICK_PROMPTS = [
  {
    title: 'Weeknight dinner',
    prompt: 'Suggest a quick 30-minute weeknight dinner using chicken, garlic, and spinach.',
  },
  {
    title: 'Ingredient swap',
    prompt: 'What can I substitute for buttermilk in pancakes without losing fluffiness?',
  },
  {
    title: 'Meal prep plan',
    prompt: 'Create a simple 3-day high-protein lunch meal prep plan with a shopping list.',
  },
  {
    title: 'Cooking technique',
    prompt: 'How do I sear salmon skin-side down so the skin turns crispy without sticking?',
  },
];
