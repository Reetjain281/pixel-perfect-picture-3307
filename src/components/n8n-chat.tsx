import { useEffect } from "react";

const WEBHOOK_URL =
  "https://reet-90.app.n8n.cloud/webhook/6389f7eb-c5e0-47c4-b7dc-97d8f7ef29b0/chat";

let started = false;

export function N8nChat() {
  useEffect(() => {
    if (started) return;
    started = true;
    void Promise.all([import("@n8n/chat"), import("@n8n/chat/style.css")]).then(([{ createChat }]) => {
      createChat({
        webhookUrl: WEBHOOK_URL,
        mode: "window",
        showWelcomeScreen: false,
        enableStreaming: true,
        initialMessages: [
          "Hi! I am InternBot. Tell me your skills and interests and I will find internships for you.",
        ],
        i18n: {
          en: {
            title: "InternBot",
            subtitle: "Your internship assistant",
            footer: "",
            getStarted: "New conversation",
            inputPlaceholder: "Type your question...",
            closeButtonTooltip: "Close chat",
          },
        },
      });
    });
  }, []);
  return null;
}
