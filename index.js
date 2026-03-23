import "dotenv/config";

// Import Gemini LLM from LangChain
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// Import message types (VERY IMPORTANT for LangChain)
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
  ToolMessage,
} from "@langchain/core/messages";

// Import external tools (calculator, explain, etc.)
import { tools } from "./tools.js";

// ======================================================
// 1. LLM SETUP (Agent Brain)
// ======================================================

// This is the AI model that will think and generate responses
const llm = new ChatGoogleGenerativeAI({
  model: "gemini-3-flash-preview", // Use stable model
  temperature: 0, // 0 = deterministic (less randomness)
});

// ======================================================
// 2. SYSTEM PROMPT (Agent Behavior Rules)
// ======================================================

// This defines how the AI agent should behave
const systemPrompt = `
You are a powerful AI agent.

You have access to these tools:
- calculator → for math calculations
- explain → for explaining concepts simply

RULES:
1. If you need a tool, respond ONLY in JSON:
{
  "tool": "tool_name",
  "input": "input for tool"
}

2. Otherwise, give final answer normally.

3. DO NOT mix JSON and text.
`;

// ======================================================
// 3. SAFE JSON PARSER (VERY IMPORTANT)
// ======================================================

// AI responses are not always reliable.
// This function safely checks if the AI output is a valid tool call.
function safeParseJSON(text) {
  try {
    const parsed = JSON.parse(text);

    // Ensure it's a valid tool call object
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "tool" in parsed &&
      "input" in parsed
    ) {
      return parsed;
    }

    return null;
  } catch {
    // If parsing fails → it's normal text, not JSON
    return null;
  }
}

// ======================================================
// 4. AGENT LOOP (CORE LOGIC)
// ======================================================

// This function runs the AI agent
async function runAgent(userInput) {
  // Messages array = conversation memory
  // It stores full conversation history
  let messages = [
    new SystemMessage(systemPrompt), // rules for AI
    new HumanMessage(userInput), // user input
  ];

  // Loop allows agent to think multiple times
  // (Think → Tool → Think → Final Answer)
  for (let step = 0; step < 5; step++) {
    console.log(`\n🧠 Step ${step + 1}`);

    // --------------------------------------------------
    // AI THINKS
    // --------------------------------------------------
    const response = await llm.invoke(messages);

    const aiText = response.content.trim();

    console.log("🤖 AI:", aiText);

    // Save AI response into memory
    messages.push(new AIMessage(aiText));

    // --------------------------------------------------
    // CHECK IF AI WANTS TO USE TOOL
    // --------------------------------------------------

    // Try to parse AI output as JSON
    const parsed = safeParseJSON(aiText);

    // If valid tool call → execute tool
    if (parsed && tools[parsed.tool]) {
      console.log(`\n🛠️ Using Tool: ${parsed.tool}`);
      console.log(`📥 Input: ${parsed.input}`);

      // Run tool function
      const result = await tools[parsed.tool](parsed.input);

      console.log(`📤 Output: ${result}`);

      // Send tool result back to AI
      // IMPORTANT: "name" is required for Gemini
      messages.push(
        new ToolMessage({
          content: result,
          name: parsed.tool,
        }),
      );

      // Continue loop → AI will think again
      continue;
    }

    // --------------------------------------------------
    // FINAL ANSWER (NO TOOL NEEDED)
    // --------------------------------------------------

    console.log("\n✅ FINAL ANSWER:\n");
    console.log(aiText);
    return;
  }

  // If loop exceeds limit
  console.log("\n⚠️ Max steps reached");
}

// ======================================================
// 5. RUN AGENT
// ======================================================

// Start the agent with user input
runAgent("Explain the meaning of life.");
