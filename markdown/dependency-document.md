# Founder OS - Dependencies

## Introduction

This document provides a complete list of all external libraries, frameworks, and services that the Founder OS application depends on to function.

---

### Frontend Styling

*   **Library:** Tailwind CSS
*   **Version:** v3.x
*   **Implementation:** Included via a CDN script tag in `index.html`.
*   **Purpose:** Used for all styling within the application. It provides utility classes that enable rapid, mobile-first UI development without writing custom CSS. A small custom configuration is included in a `<script>` tag in the `<head>` to define project-specific colors (like `purple`) and animations.

---

### JavaScript Libraries & Modules

Dependencies are managed via an **`importmap`** in `index.html`, which allows for using bare module specifiers in the JavaScript code.

*   **Library:** `@google/genai`
*   **Version:** `^1.13.0`
*   **Source:** `https://esm.sh/@google/genai@^1.13.0`
*   **Purpose:** This is the official Google AI SDK for JavaScript. It is the core dependency used in `services/geminiService.js` to communicate with the Google Gemini API. It simplifies the process of making API requests and handling responses.

---

### APIs and External Services

*   **Service:** Google Gemini API
*   **Model:** `gemini-2.5-flash`
*   **Purpose:** This is the core engine of the application. The Gemini API is responsible for generating all the dynamic content for a user's dashboard based on the prompts and schemas provided by the `services/geminiService.js` module. The application relies on the "JSON mode" feature of the API to ensure structured and predictable data responses. An API key with access to this service is required for the application to function.