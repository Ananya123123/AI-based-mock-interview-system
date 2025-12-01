// utils/chatSession.ts

export const chatSession = {
  sendMessage: async (prompt: string) => {
    // This is a mock response for testing purposes
    // Replace this with your actual API call to your AI/chat backend
    console.log("Prompt sent to chatSession:", prompt);

    return {
      response: {
        text: () =>
          JSON.stringify({
            feedback: "This is sample feedback from AI. Tip: Try to be more concise and include examples.",
            rating: 4,
            correctAns: "(An ideal short answer would include...)"
          }),
      },
    };
  },
};
