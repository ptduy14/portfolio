// LEGACY (chat v1): not used by the app, kept as development history.
import { createContext, useReducer } from "react";
import chatbotReducer from "../reducer/chatbotReducer";

export const ChatbotContext = createContext(null);

export default function ChatbotProvider({ children }) {
  const initialState = {
    sessionId: null,
    messages: [],
    isChatInitialized: false,
  };

  const [chatbot, dispatch] = useReducer(chatbotReducer, initialState);

  const contextValue = {
    chatbot,
    dispatch,
  };

  return (
    <ChatbotContext.Provider value={contextValue}>
      {children}
    </ChatbotContext.Provider>
  );
}
