/**
 * This service module handles all communication with the Google Gemini API.
 * It is responsible for constructing the prompt, defining the expected response schema,
 * making the API call, and handling potential errors.
 */

import { GoogleGenAI, Type } from "@google/genai";

// Defines the strict JSON structure for the initial dashboard.
const schemaV1 = {
  type: Type.OBJECT,
  properties: {
    licenses: {
      type: Type.ARRAY,
      description: "List of potential licenses, permits, and registrations.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "The name of the license or permit (e.g., Business License, Seller's Permit)." },
          agency: { type: Type.STRING, description: "The government agency that issues it (e.g., City of Beverly Hills, State of California)." },
          recommendation: { type: Type.STRING, description: "A concise, expert recommendation about this item." },
          link: { type: Type.STRING, description: "A real, high-quality URL to the agency or for more info." },
          link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Visit Agency Site')." },
          searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
        },
        required: ["name", "agency", "recommendation", "searchQuery"],
      },
    },
    hrOperations: {
      type: Type.ARRAY,
      description: "A list of initial steps for setting up human resources.",
      items: {
        type: Type.OBJECT,
        properties: {
          task: { type: Type.STRING, description: "The specific HR task (e.g., Get an EIN, Set Up Payroll)." },
          recommendation: { type: Type.STRING, description: "A concise, expert recommendation about this task." },
          link: { type: Type.STRING, description: "A real, high-quality URL to a government site (e.g., IRS.gov) or a popular tool." },
          link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Apply on IRS.gov')." },
          searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
        },
        required: ["task", "recommendation", "searchQuery"],
      },
    },
    localConsiderations: {
        type: Type.ARRAY,
        description: "Local considerations based on the zip code, such as zoning or municipal regulations.",
        items: {
            type: Type.OBJECT,
            properties: {
                topic: { type: Type.STRING, description: "The topic of the local consideration (e.g., Zoning Laws, Local Business Tax)." },
                recommendation: { type: Type.STRING, description: "A concise, expert recommendation about this topic." },
                link: { type: Type.STRING, description: "A real, high-quality URL to the local municipal or county website." },
                link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Check Local Zoning')." },
                searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
            },
            required: ["topic", "recommendation", "searchQuery"],
        },
    },
    investmentStrategy: {
      type: Type.ARRAY,
      description: "Key considerations and strategies for seeking investment.",
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING, description: "The investment topic (e.g., Pitch Deck, Investor Types)." },
          recommendation: { type: Type.STRING, description: "A concise, expert recommendation on this topic." },
          link: { type: Type.STRING, description: "A real, high-quality URL to a reputable article (e.g., from Forbes, TechCrunch) or resource." },
          link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Read Guide to Pitch Decks')." },
          searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
        },
        required: ["topic", "recommendation", "searchQuery"],
      }
    },
    insuranceOptions: {
      type: Type.ARRAY,
      description: "A list of essential business insurance types.",
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, description: "The type of insurance (e.g., General Liability, Cyber Insurance)." },
          recommendation: { type: Type.STRING, description: "A concise, expert recommendation about this insurance type." },
          link: { type: Type.STRING, description: "A real, high-quality URL to an article explaining the insurance." },
          link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Learn About Cyber Insurance')." },
          searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
        },
        required: ["type", "recommendation", "searchQuery"],
      }
    },
    riskManagement: {
      type: Type.ARRAY,
      description: "Common business risks and potential mitigation strategies.",
      items: {
        type: Type.OBJECT,
        properties: {
          risk: { type: Type.STRING, description: "A potential business risk (e.g., Market Competition, Cash Flow Issues)." },
          recommendation: { type: Type.STRING, description: "A concise, expert recommendation on how to mitigate the risk." },
          link: { type: Type.STRING, description: "A real, high-quality URL to an article or tool about managing this risk." },
          link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Strategies for Cash Flow')." },
          searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
        },
        required: ["risk", "recommendation", "searchQuery"],
      }
    },
    hiringScenarios: {
        type: Type.ARRAY,
        description: "An analysis of the pros and cons for different hiring scenarios.",
        items: {
            type: Type.OBJECT,
            properties: {
                scenario: { type: Type.STRING, description: "The hiring scenario, e.g., 'Hiring Employees' or 'Using Freelancers'." },
                pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of advantages." },
                cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of disadvantages." }
            },
            required: ["scenario", "pros", "cons"]
        }
    },
    founderWellbeing: {
      type: Type.ARRAY,
      description: "Tools and resources to support a founder's mental health.",
      items: {
        type: Type.OBJECT,
        properties: {
          tool: { type: Type.STRING, description: "The name of the tool, resource, or practice (e.g., Headspace App, Founder Support Group)." },
          recommendation: { type: Type.STRING, description: "A concise recommendation on how to use this tool." },
          link: { type: Type.STRING, description: "A real, high-quality URL to the tool's website or an article about the practice." },
          link_text: { type: Type.STRING, description: "Short, actionable text for the link (e.g., 'Visit Headspace')." },
          searchQuery: { type: Type.STRING, description: "A simple, effective Google search query for this topic as a reliable fallback." }
        },
        required: ["tool", "recommendation", "searchQuery"],
      }
    },
  },
  required: ["licenses", "hrOperations", "localConsiderations", "investmentStrategy", "insuranceOptions", "riskManagement", "hiringScenarios", "founderWellbeing"],
};

// Defines the strict JSON structure for the final strategic plan.
const schemaV2 = {
    type: Type.OBJECT,
    properties: {
        riskReductionScenarios: {
            type: Type.ARRAY,
            description: "A list of key risks, framed as actionable scenarios with potential savings.",
            items: {
                type: Type.OBJECT,
                properties: {
                    risk: { type: Type.STRING, description: "The specific business risk identified (e.g., 'Cash Flow Issues')." },
                    mitigationAction: { type: Type.STRING, description: "A concrete action to reduce this risk." },
                    potentialSavingsOrBenefit: { type: Type.STRING, description: "A quantified or qualitative description of the financial savings or business benefit from taking this action (e.g., 'Could save up to 15% on operational costs')." }
                },
                required: ["risk", "mitigationAction", "potentialSavingsOrBenefit"]
            }
        },
        profitImprovementStrategies: {
            type: Type.ARRAY,
            description: "Actionable strategies focused on increasing profit.",
            items: {
                type: Type.OBJECT,
                properties: {
                    strategy: { type: Type.STRING, description: "The name of the profit-driving strategy (e.g., 'Introduce a Subscription Model')." },
                    implementationSteps: { type: Type.ARRAY, items: {type: Type.STRING }, description: "A brief, step-by-step list on how to implement this strategy." },
                    estimatedImpact: { type: Type.STRING, description: "An estimated impact on revenue or profit margin (e.g., 'Potential to increase customer LTV by 40%')." }
                },
                required: ["strategy", "implementationSteps", "estimatedImpact"]
            }
        },
        businessEntityTaxComparison: {
            type: Type.ARRAY,
            description: "A comparison of different business legal structures and their tax implications. Provide 4 items: Sole Proprietorship, LLC, S-Corporation, and C-Corporation.",
            items: {
                type: Type.OBJECT,
                properties: {
                    entityType: { type: Type.STRING, description: "The business entity type (e.g., 'Sole Proprietorship')." },
                    taxationModel: { type: Type.STRING, description: "How the entity is taxed (e.g., 'Pass-through taxation, profits taxed at individual rate')." },
                    idealFor: { type: Type.STRING, description: "The ideal founder profile or business stage for this entity." }
                },
                required: ["entityType", "taxationModel", "idealFor"]
            }
        },
        financialOperationalStrategies: {
            type: Type.ARRAY,
            description: "Actionable strategies for financial and operational management. Provide two items: one for tax payment cadence and one for employee break-even.",
            items: {
                type: Type.OBJECT,
                properties: {
                    strategyName: { type: Type.STRING, description: "The name of the strategy (e.g., 'Tax Payment Cadence', 'Employee Break-Even Point')." },
                    recommendation: { type: Type.STRING, description: "The recommended action or formula (e.g., 'Pay taxes quarterly', 'Formula: Monthly Cost / Avg. Revenue per Customer')." },
                    rationale: { type: Type.STRING, description: "The reasoning behind the recommendation." }
                },
                required: ["strategyName", "recommendation", "rationale"]
            }
        },
        hiringModelComparison: {
            type: Type.OBJECT,
            description: "A comparison between hiring W-2 employees and 1099 contractors.",
            properties: {
                employee: {
                    type: Type.OBJECT,
                    properties: {
                        description: { type: Type.STRING, description: "A brief description of the W-2 Employee model." },
                        costImplications: { type: Type.STRING, description: "Financial implications, including payroll taxes and benefits." },
                        bestFor: { type: Type.STRING, description: "The ideal scenarios for hiring an employee." }
                    },
                    required: ["description", "costImplications", "bestFor"]
                },
                contractor: {
                     type: Type.OBJECT,
                    properties: {
                        description: { type: Type.STRING, description: "A brief description of the 1099 Contractor model." },
                        costImplications: { type: Type.STRING, description: "Financial implications, focusing on direct cost savings and tax responsibilities." },
                        bestFor: { type: Type.STRING, description: "The ideal scenarios for hiring a contractor." }
                    },
                    required: ["description", "costImplications", "bestFor"]
                }
            },
            required: ["employee", "contractor"]
        },
        strategicGrowthScenarios: {
            type: Type.ARRAY,
            description: "Two distinct 'what-if' growth scenarios for the business.",
            items: {
                type: Type.OBJECT,
                properties: {
                    scenarioName: { type: Type.STRING, description: "The name of the scenario (e.g., 'Aggressive Market Expansion')." },
                    description: { type: Type.STRING, description: "A short paragraph describing this strategic path." },
                    keyActions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-4 key actions required for this scenario." },
                    outlook: { type: Type.STRING, description: "The potential outcome or outlook if this path is followed successfully." }
                },
                required: ["scenarioName", "description", "keyActions", "outlook"]
            }
        }
    },
    required: ["riskReductionScenarios", "profitImprovementStrategies", "businessEntityTaxComparison", "financialOperationalStrategies", "hiringModelComparison", "strategicGrowthScenarios"]
};


async function handleApiCall(prompt, schema) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
        },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        throw new Error("The AI service returned an empty response.");
    }
    
    return JSON.parse(jsonText);
}


export async function getBusinessRequirements(businessType, zipCode) {
  try {
    const prompt = `You are Founder OS, an AI startup curator. Provide a comprehensive dashboard for a "${businessType}" in US zip code "${zipCode}". For each category, provide a list of items with concise recommendations. For each item with a link, you MUST provide a real, high-quality URL and also a simple, effective Google search query for that topic to be used as a reliable fallback. If a category is not applicable, return an empty array. Your response must strictly follow the provided JSON schema.`;
    return await handleApiCall(prompt, schemaV1);
  } catch (error) {
    console.error("Gemini API call for Dashboard failed:", error);
    if (error.message.toLowerCase().includes("api key") || (error instanceof ReferenceError && error.message.includes("process is not defined"))) {
        throw new Error("Configuration Error: API_KEY is missing. Please have the administrator set it.");
    }
    if (error instanceof SyntaxError) {
      throw new Error("The AI service returned a response that could not be understood. Please try again.");
    }
    throw new Error("An unexpected error occurred while contacting the AI service.");
  }
}

export async function getStrategicScenarios(businessType, zipCode, initialData) {
    try {
        const initialDataString = JSON.stringify(initialData, null, 2);
        const prompt = `
            You are Founder OS, an expert business strategist. A founder starting a "${businessType}" in zip code "${zipCode}" has the following initial analysis:
            ---
            ${initialDataString}
            ---
            Synthesize this data into a "Strategic Growth & Risk Plan". Create a high-level report covering:
            1.  **Risk Reduction Scenarios**: From the 'riskManagement' data, identify 2-3 key risks. Propose a mitigation action and a compelling potential saving/benefit for each.
            2.  **Profit Improvement Strategies**: Propose 2-3 actionable strategies to increase profit. For each, provide implementation steps as a list of strings, and an estimated impact.
            3.  **Business Structure Tax Analysis**: Compare Sole Proprietorship, LLC, S-Corporation, and C-Corporation on their taxation model and ideal founder profile.
            4.  **Financial Operations**: Provide two strategies: one recommending a tax payment schedule (quarterly vs. annual) and another with a simple formula for employee break-even analysis.
            5.  **Hiring Model Comparison**: Compare a W-2 Employee vs. a 1099 Contractor. Detail cost implications (including taxes and benefits), level of control, and which is best for specific startup needs, considering a small team of 1-7 people.
            6.  **Strategic Growth Scenarios**: Outline two distinct growth scenarios (e.g., Aggressive vs. Lean). For each, list key actions as a list of strings, and a realistic outlook.
            Your response MUST strictly follow the provided JSON schema.
        `;
        return await handleApiCall(prompt, schemaV2);
    } catch (error) {
        console.error("Gemini API call for Strategic Plan failed:", error);
        if (error.message.toLowerCase().includes("api key") || (error instanceof ReferenceError && error.message.includes("process is not defined"))) {
            throw new Error("Configuration Error: API_KEY is missing. Please have the administrator set it.");
        }
        if (error instanceof SyntaxError) {
          throw new Error("The AI service returned a response that could not be understood. Please try again.");
        }
        throw new Error("An unexpected error occurred while generating the strategic plan.");
    }
}