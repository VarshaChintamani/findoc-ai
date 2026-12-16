
export interface ChatMessage {
    role: "user" | "assistant";
    content: string;
    sources?: unknown[];
}

export interface ChatConversation {
    id: string;
    title: string;
    messages: ChatMessage[];
    updatedAt: string;
}

const STORAGE_KEY = "findoc-ai-chat-history";

export const getConversations = (): ChatConversation[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) return [];

        const parsed: unknown = JSON.parse(stored);

        return Array.isArray(parsed) ? parsed as ChatConversation[] : [];
    } catch {
        return [];
    }
};

export const saveConversation = (
    conversation: ChatConversation
): void => {
    const conversations = getConversations();

    const updated = [
        conversation,
        ...conversations.filter(
            (item) => item.id !== conversation.id
        ),
    ];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const deleteConversation = (id: string): void => {
    const updated = getConversations().filter(
        (conversation) => conversation.id !== id
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const createConversation = (
    firstMessage: string
): ChatConversation => ({
    id: crypto.randomUUID(),
    title:
        firstMessage.length > 45
            ? `${firstMessage.slice(0, 45)}...`
            : firstMessage,
    messages: [],
    updatedAt: new Date().toISOString(),
});

export const getConversationById = (
    id: string
): ChatConversation | null => {
    return getConversations().find(
        (conversation) => conversation.id === id
    ) ?? null;
};