/**
 * Main application logic for the Founder OS Startup Requirements Guide.
 * This file handles:
 * - DOM element selection and event listeners.
 * - UI state management for a unified dashboard experience.
 * - Form submission and calling both Gemini services sequentially.
 * - Rendering a single, interactive, tabbed dashboard with all results.
 */

import { getBusinessRequirements, getStrategicScenarios } from './services/geminiService.js';

// --- DOM Element Selectors ---
const form = document.getElementById('requirements-form');
const businessTypeInput = document.getElementById('businessType');
const zipCodeInput = document.getElementById('zipCode');
const submitButton = document.getElementById('submit-button');
const buttonContent = document.getElementById('button-content');
const buttonLoading = document.getElementById('button-loading');

const outputContainer = document.getElementById('output-container');
const errorContainer = document.getElementById('error-container');
const errorMessage = document.getElementById('error-message');
const resultsContainer = document.getElementById('results-container');
const initialStateContainer = document.getElementById('initial-state-container');

// --- State Variables ---
let currentBusinessType = '';
let currentZipCode = '';

// --- UI State Management ---
const setUIState = (state) => {
    submitButton.disabled = false;
    buttonContent.classList.remove('hidden');
    buttonLoading.classList.add('hidden');

    errorContainer.classList.add('hidden');
    resultsContainer.classList.add('hidden');
    initialStateContainer.classList.add('hidden');

    resultsContainer.innerHTML = '';
    errorMessage.textContent = '';

    switch (state) {
        case 'loading':
            submitButton.disabled = true;
            buttonContent.classList.add('hidden');
            buttonLoading.classList.remove('hidden');
            resultsContainer.classList.remove('hidden');
            resultsContainer.innerHTML = `
                <div class="text-center py-10 animate-fade-in bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
                    <div class="animate-pulse flex flex-col items-center gap-4">
                        <div class="w-12 h-12 bg-gray-300 rounded-full"></div>
                        <h3 class="text-xl font-bold text-gray-400 mt-4">Building Your Founder OS...</h3>
                        <p class="text-gray-400">Curating requirements and synthesizing your strategic plan. This may take a moment.</p>
                    </div>
                </div>`;
            break;
        case 'error':
            errorContainer.classList.remove('hidden');
            break;
        case 'success':
            resultsContainer.classList.remove('hidden');
            break;
        case 'initial':
        default:
            initialStateContainer.classList.remove('hidden');
            break;
    }
};

// --- Rendering Functions ---

/**
 * Creates the HTML for a link with a reliable fallback search link.
 * @param {string} link - The primary URL.
 * @param {string} link_text - The anchor text for the primary link.
 * @param {string} searchQuery - The search term for the fallback link.
 * @returns {string} - The combined HTML for both links.
 */
const createLinkWithFallback = (link, link_text, searchQuery) => {
    if (!link && !searchQuery) return '';
    const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
    
    let primaryLink = '';
    if (link) {
        primaryLink = `<a href="${link}" target="_blank" class="text-sm text-purple font-semibold hover:underline">${link_text || 'Learn More'} &rarr;</a>`;
    }

    const fallbackLink = `<a href="${googleSearchUrl}" target="_blank" class="text-xs text-gray-500 hover:underline ml-2 opacity-80">(Search for this)</a>`;

    return `<div class="mt-1">${primaryLink}${fallbackLink}</div>`;
};

/**
 * Renders the entire unified dashboard with multiple interactive tabs.
 * @param {object} dashboardData - Data from the first API call (getBusinessRequirements).
 * @param {object} strategicData - Data from the second API call (getStrategicScenarios).
 */
const renderUnifiedDashboard = (dashboardData, strategicData) => {
    setUIState('success');

    const icons = {
        setup: `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>`,
        strategy: `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>`,
        finance: `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>`,
        resources: `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>`,
    };
    
    // Deconstruct data
    const { licenses, hrOperations, localConsiderations, investmentStrategy, insuranceOptions, founderWellbeing } = dashboardData;
    const { riskReductionScenarios, profitImprovementStrategies, strategicGrowthScenarios, businessEntityTaxComparison, financialOperationalStrategies, hiringModelComparison } = strategicData;

    resultsContainer.innerHTML = `
        <div class="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
            <h2 class="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-1">Founder OS Dashboard</h2>
            <p class="text-center text-gray-500 mb-6">An interactive playbook for your ${currentBusinessType}</p>

            <!-- Tabs Navigation -->
            <div class="border-b border-gray-200 mb-6">
                <nav id="dashboard-tabs" class="flex flex-wrap -mb-px" aria-label="Tabs">
                    <button data-tab="setup" class="flex items-center gap-2 whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm text-purple border-purple">
                        ${icons.setup} Setup Checklist
                    </button>
                    <button data-tab="strategy" class="flex items-center gap-2 whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300">
                         ${icons.strategy} Strategy & Growth
                    </button>
                    <button data-tab="finance" class="flex items-center gap-2 whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300">
                        ${icons.finance} Financial Playbook
                    </button>
                    <button data-tab="resources" class="flex items-center gap-2 whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300">
                        ${icons.resources} Curated Resources
                    </button>
                </nav>
            </div>

            <!-- Tab Content -->
            <div id="tab-content">
                <!-- Setup Checklist Tab -->
                <div id="tab-panel-setup" class="space-y-6 animate-fade-in">
                    ${createSection('Licenses & Permits', licenses.map(item => `
                        <h4 class="font-bold text-gray-700">${item.name}</h4>
                        <p class="text-sm text-gray-600">${item.recommendation}</p>
                        ${createLinkWithFallback(item.link, item.link_text, item.searchQuery)}
                    `).join('<hr class="my-3 border-gray-200">'))}
                     ${createSection('HR First Steps', hrOperations.map(item => `
                        <h4 class="font-bold text-gray-700">${item.task}</h4>
                        <p class="text-sm text-gray-600">${item.recommendation}</p>
                        ${createLinkWithFallback(item.link, item.link_text, item.searchQuery)}
                    `).join('<hr class="my-3 border-gray-200">'))}
                     ${createSection('Local Considerations', localConsiderations.map(item => `
                        <h4 class="font-bold text-gray-700">${item.topic}</h4>
                        <p class="text-sm text-gray-600">${item.recommendation}</p>
                        ${createLinkWithFallback(item.link, item.link_text, item.searchQuery)}
                    `).join('<hr class="my-3 border-gray-200">'))}
                </div>

                <!-- Strategy & Growth Tab (hidden by default) -->
                <div id="tab-panel-strategy" class="hidden space-y-8">
                   ${createSection('Risk Reduction Scenarios', riskReductionScenarios.map(item => `
                        <h4 class="font-bold text-gray-700">${item.risk}</h4>
                        <p class="mt-1 text-sm text-gray-600"><span class="font-semibold">Action:</span> ${item.mitigationAction}</p>
                        <p class="mt-2 text-sm font-semibold text-green-700 bg-green-100 p-2 rounded-md inline-block">💡 Benefit: ${item.potentialSavingsOrBenefit}</p>
                    `).join('<hr class="my-4 border-gray-200">'), 'Ideas to de-risk your venture.')}
                    
                    ${createSection('Profit Improvement Strategies', profitImprovementStrategies.map(item => `
                         <h4 class="font-bold text-gray-700">${item.strategy}</h4>
                         <p class="mt-1 text-sm text-gray-600 font-semibold">Implementation Steps:</p>
                         ${createChecklist(item.implementationSteps)}
                         <p class="mt-2 text-sm font-semibold text-blue-700 bg-blue-100 p-2 rounded-md inline-block">📈 Impact: ${item.estimatedImpact}</p>
                    `).join('<hr class="my-4 border-gray-200">'), 'Actionable ways to boost your bottom line.')}

                    <div class="p-4 bg-gray-50 rounded-lg">
                        <h3 class="font-bold text-lg text-gray-800 mb-3">Strategic Growth Scenarios</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${strategicGrowthScenarios.map(item => `
                            <div class="p-4 bg-white rounded-lg border border-gray-200">
                                 <h4 class="font-bold text-gray-800 text-lg mb-2 text-center">${item.scenarioName}</h4>
                                 <p class="text-sm text-gray-600 mb-3">${item.description}</p>
                                 <h5 class="font-semibold text-sm mb-2 text-gray-700">Key Actions:</h5>
                                 ${createChecklist(item.keyActions)}
                                 <h5 class="font-semibold text-sm mb-1 mt-3 text-gray-700">Outlook:</h5>
                                 <p class="text-sm text-gray-600">${item.outlook}</p>
                            </div>`).join('')}
                        </div>
                    </div>
                </div>

                <!-- Financial Playbook Tab (hidden by default) -->
                <div id="tab-panel-finance" class="hidden space-y-8">
                    ${createSection('Business Entity Tax Comparison', `
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${businessEntityTaxComparison.map(item => `
                            <div class="p-4 bg-white rounded-lg border border-gray-200">
                                <h4 class="font-bold text-gray-700">${item.entityType}</h4>
                                <p class="mt-1 text-sm text-gray-600"><span class="font-semibold">Tax Model:</span> ${item.taxationModel}</p>
                                <p class="mt-1 text-sm text-gray-600"><span class="font-semibold">Ideal For:</span> ${item.idealFor}</p>
                            </div>`).join('')}
                        </div>
                    `, 'How your choice of company structure affects your taxes.')}

                    ${createSection('Financial & Operational Strategies', `
                        <div class="space-y-4">
                        ${financialOperationalStrategies.map(item => `
                            <div class="p-4 bg-white rounded-lg border border-gray-200">
                                <h4 class="font-bold text-gray-700 flex justify-between items-center">${item.strategyName}
                                ${item.strategyName.toLowerCase().includes('break-even') ? `
                                <button title="Copy Formula" class="copy-button p-1.5 text-gray-500 hover:bg-gray-200 rounded-md transition-colors" data-copy-text="${item.recommendation}">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                </button>
                                ` : ''}
                                </h4>
                                <p class="mt-1 text-sm text-gray-600"><span class="font-semibold">Recommendation:</span> ${item.recommendation}</p>
                                <p class="mt-1 text-sm text-gray-600"><span class="font-semibold">Rationale:</span> ${item.rationale}</p>
                            </div>`).join('')}
                        </div>
                    `, 'Key financial decisions for early-stage startups.')}

                    ${createSection('Hiring Model: Employee vs. Contractor', `
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="p-4 bg-white rounded-lg border-l-4 border-purple">
                                <h4 class="font-bold text-gray-800 text-lg mb-2">W-2 Employee</h4>
                                <p class="text-sm text-gray-600 mb-3">${hiringModelComparison.employee.description}</p>
                                <h5 class="font-semibold text-sm mb-1 text-gray-700">Cost & Control:</h5>
                                <p class="text-sm text-gray-600 mb-3">${hiringModelComparison.employee.costImplications}</p>
                                <h5 class="font-semibold text-sm mb-1 text-gray-700">Best For:</h5>
                                <p class="text-sm text-gray-600">${hiringModelComparison.employee.bestFor}</p>
                            </div>
                            <div class="p-4 bg-white rounded-lg border-l-4 border-gray-400">
                                <h4 class="font-bold text-gray-800 text-lg mb-2">1099 Contractor</h4>
                                <p class="text-sm text-gray-600 mb-3">${hiringModelComparison.contractor.description}</p>
                                <h5 class="font-semibold text-sm mb-1 text-gray-700">Cost & Control:</h5>
                                <p class="text-sm text-gray-600 mb-3">${hiringModelComparison.contractor.costImplications}</p>
                                <h5 class="font-semibold text-sm mb-1 text-gray-700">Best For:</h5>
                                <p class="text-sm text-gray-600">${hiringModelComparison.contractor.bestFor}</p>
                            </div>
                        </div>
                    `, 'Understanding the cost and control trade-offs in hiring.')}
                </div>

                <!-- Curated Resources Tab (hidden by default) -->
                <div id="tab-panel-resources" class="hidden space-y-6">
                    ${createSection('Investment Strategy', investmentStrategy.map(item => `
                        <h4 class="font-bold text-gray-700">${item.topic}</h4>
                        <p class="text-sm text-gray-600">${item.recommendation}</p>
                        ${createLinkWithFallback(item.link, item.link_text, item.searchQuery)}
                    `).join('<hr class="my-3 border-gray-200">'))}
                     ${createSection('Insurance Options', insuranceOptions.map(item => `
                        <h4 class="font-bold text-gray-700">${item.type}</h4>
                        <p class="text-sm text-gray-600">${item.recommendation}</p>
                        ${createLinkWithFallback(item.link, item.link_text, item.searchQuery)}
                    `).join('<hr class="my-3 border-gray-200">'))}
                     ${createSection('Founder Wellbeing', founderWellbeing.map(item => `
                        <h4 class="font-bold text-gray-700">${item.tool}</h4>
                        <p class="text-sm text-gray-600">${item.recommendation}</p>
                        ${createLinkWithFallback(item.link, item.link_text, item.searchQuery)}
                    `).join('<hr class="my-3 border-gray-200">'))}
                </div>
            </div>
        </div>
    `;

    addDashboardEventListeners();
    outputContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/** Helper to create a standard section structure */
const createSection = (title, content, subtitle = '') => {
    if (!content || (Array.isArray(content) && content.length === 0) || content.trim() === '') return '';
    return `
        <div class="p-4 bg-gray-50 rounded-lg">
            <h3 class="font-bold text-lg text-gray-800">${title}</h3>
            ${subtitle ? `<p class="text-sm text-gray-500 mb-3">${subtitle}</p>` : ''}
            <div class="mt-3">${content}</div>
        </div>
    `;
};

/** Helper to create an interactive checklist from an array of strings */
const createChecklist = (items) => {
    if (!items || !Array.isArray(items)) return '';
    return `
        <ul class="space-y-2 mt-2">
            ${items.map(item => `
                <li class="flex items-start">
                    <label class="flex items-center text-sm text-gray-700 cursor-pointer">
                        <input type="checkbox" class="h-4 w-4 rounded border-gray-300 text-purple focus:ring-purple mr-3 transition">
                        <span class="checkable-item">${item}</span>
                    </label>
                </li>
            `).join('')}
        </ul>
    `;
};

/**
 * Adds all necessary event listeners for the interactive dashboard.
 */
const addDashboardEventListeners = () => {
    // Tab switching logic
    const tabs = document.querySelectorAll('#dashboard-tabs button');
    const panels = document.querySelectorAll('#tab-content > div');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => {
                t.classList.remove('text-purple', 'border-purple');
                t.classList.add('text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300');
            });
            tab.classList.add('text-purple', 'border-purple');
            tab.classList.remove('text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300');
            
            const targetPanelId = `tab-panel-${tab.dataset.tab}`;
            panels.forEach(panel => {
                if (panel.id === targetPanelId) {
                    panel.classList.remove('hidden');
                    // Add animation class for an engaging feel
                    panel.classList.add('animate-fade-in');
                } else {
                    panel.classList.add('hidden');
                    // Remove animation class from hidden panels to reset them for next time
                    panel.classList.remove('animate-fade-in');
                }
            });
        });
    });

    // Checklist item interaction
    document.querySelectorAll('.checkable-item').forEach(item => {
        item.parentElement.addEventListener('change', (e) => {
            if (e.target.checked) {
                item.classList.add('line-through', 'text-gray-500');
            } else {
                item.classList.remove('line-through', 'text-gray-500');
            }
        });
    });

    // Copy button functionality with enhanced visual feedback
    document.querySelectorAll('.copy-button').forEach(button => {
        const originalIconHTML = button.innerHTML;
        const checkIconHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>`;

        button.addEventListener('click', async () => {
            if (button.title === 'Copied!') return; // Prevent multiple clicks during timeout

            const textToCopy = button.dataset.copyText;
            try {
                await navigator.clipboard.writeText(textToCopy);
                const originalTitle = button.title;
                
                button.innerHTML = checkIconHTML;
                button.title = 'Copied!';
                
                setTimeout(() => { 
                    button.title = originalTitle;
                    button.innerHTML = originalIconHTML;
                }, 2000);
            } catch (err) {
                console.error('Failed to copy text: ', err);
                button.title = 'Failed to copy';
            }
        });
    });
};


// --- Event Handlers ---
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setUIState('loading');
    
    currentBusinessType = businessTypeInput.value.trim();
    currentZipCode = zipCodeInput.value.trim();

    if (!currentBusinessType || !currentZipCode) {
        errorMessage.textContent = 'Please fill out both Business Type and Zip Code.';
        setUIState('error');
        return;
    }
    if (!/^\d{5}$/.test(currentZipCode)) {
        errorMessage.textContent = 'Please enter a valid 5-digit US zip code.';
        setUIState('error');
        return;
    }

    try {
        // Step 1: Get initial business requirements
        const dashboardData = await getBusinessRequirements(currentBusinessType, currentZipCode);
        if (!dashboardData) throw new Error("Received no initial data from the service.");

        // Step 2: Get strategic scenarios using the first set of data as context
        const strategicData = await getStrategicScenarios(currentBusinessType, currentZipCode, dashboardData);
        if (!strategicData) throw new Error("Received no strategic data from the service.");

        // Step 3: Render the unified dashboard with both sets of data
        renderUnifiedDashboard(dashboardData, strategicData);

    } catch (err) {
        errorMessage.textContent = err.message || 'An unknown error occurred while building your dashboard.';
        setUIState('error');
        outputContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});


// --- Initial Setup ---
document.addEventListener('DOMContentLoaded', () => {
    setUIState('initial');
});