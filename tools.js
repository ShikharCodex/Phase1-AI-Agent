// This file contains all tools the agent can use
// Tools = functions that perform real actions

export const tools = {
  // --------------------------------------------------
  // CALCULATOR TOOL
  // --------------------------------------------------
  calculator: async (input) => {
    try {
      // Evaluate math expression safely
      const result = Function(`"use strict"; return (${input})`)();

      return `Result: ${result}`;
    } catch {
      return "Invalid math expression";
    }
  },

  // --------------------------------------------------
  // EXPLAIN TOOL
  // --------------------------------------------------
  explain: async (input) => {
    // This is a simple placeholder explanation tool
    // Later you can replace this with real LLM-based explanation
    return `Simple Explanation of "${input}":\n\n${input} is explained in a beginner-friendly way.`;
  },
};
