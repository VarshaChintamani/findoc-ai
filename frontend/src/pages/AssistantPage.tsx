
import { useEffect, useState } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    CircularProgress,
} from "@mui/material";
import { Send, Bot, User } from "lucide-react";
import { askAssistant } from "../services/assistant";
import {
    type ChatMessage,
    type ChatConversation,
    createConversation,
    getConversations,
    saveConversation,
} from "../services/chatHistory";

interface AssistantPageProps {
    selectedConversation: ChatConversation | null;
    onConversationSaved: (id: string) => void;
}

export default function AssistantPage({
    selectedConversation,
    onConversationSaved,
}: AssistantPageProps) {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (selectedConversation) {
            setConversationId(selectedConversation.id);
            setMessages(selectedConversation.messages);
        } else {
            setConversationId(null);
            setMessages([]);
        }

        setError("");
        setQuestion("");
    }, [selectedConversation?.id]);

    const handleSend = async () => {
        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || loading) return;

        const existingConversation = conversationId
            ? getConversations().find(
                (item) => item.id === conversationId
            )
            : null;

        const conversation =
            existingConversation ??
            createConversation(trimmedQuestion);

        const userMessage: ChatMessage = {
            role: "user",
            content: trimmedQuestion,
        };

        const updatedMessages = [...messages, userMessage];

        setConversationId(conversation.id);
        setMessages(updatedMessages);
        setQuestion("");
        setLoading(true);
        setError("");

        try {
            const result = await askAssistant(trimmedQuestion);

            const assistantMessage: ChatMessage = {
                role: "assistant",
                content: result.answer ?? "No answer was returned.",
                sources: result.sources ?? [],
            };

            const finalMessages = [
                ...updatedMessages,
                assistantMessage,
            ];

            setMessages(finalMessages);

            const updatedConversation: ChatConversation = {
                ...conversation,
                messages: finalMessages,
                updatedAt: new Date().toISOString(),
            };

            saveConversation(updatedConversation);
            onConversationSaved(conversation.id);
        } catch (err) {
            const failedConversation: ChatConversation = {
                ...conversation,
                messages: updatedMessages,
                updatedAt: new Date().toISOString(),
            };

            saveConversation(failedConversation);
            onConversationSaved(conversation.id);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to connect to FinDoc AI."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: "#172033" }}>
                AI Assistant
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
                Ask questions about personal finance and financial concepts.
            </Typography>

            <Paper
                elevation={0}
                sx={{
                    maxWidth: 850,
                    minHeight: 450,
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #E5E9F0",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                    <Bot color="#159B83" size={25} />
                    <Typography sx={{ fontWeight: 700 }}>FinDoc AI</Typography>
                </Box>

                <Box sx={{ flex: 1, maxHeight: 420, overflowY: "auto", mb: 2 }}>
                    {messages.length === 0 && (
                        <Box sx={{ bgcolor: "#F1F7F6", p: 2, borderRadius: 2, maxWidth: "80%" }}>
                            <Typography>
                                Hello! I'm FinDoc AI. Ask me anything about personal finance.
                            </Typography>
                        </Box>
                    )}

                    {messages.map((message, index) => (
                        <Box
                            key={index}
                            sx={{
                                display: "flex",
                                justifyContent: message.role === "user" ? "flex-end" : "flex-start",
                                mb: 2,
                            }}
                        >
                            <Box
                                sx={{
                                    maxWidth: "85%",
                                    bgcolor: message.role === "user" ? "#E8F0FE" : "#F1F7F6",
                                    p: 2,
                                    borderRadius: 2,
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                    {message.role === "user" ? <User size={16} /> : <Bot size={16} color="#159B83" />}
                                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                        {message.role === "user" ? "You" : "FinDoc AI"}
                                    </Typography>
                                </Box>

                                <Typography sx={{ whiteSpace: "pre-wrap" }}>
                                    {message.content}
                                </Typography>

                                {message.sources && message.sources.length > 0 && (
                                    <Box sx={{ mt: 2, pt: 2, borderTop: "1px solid #DCE5E3" }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                                            Sources
                                        </Typography>

                                        {message.sources.map((source, sourceIndex) => {
                                            const details =
                                                typeof source === "object" && source !== null
                                                    ? source as {
                                                        document?: string;
                                                        page?: number | string;
                                                        citation?: string;
                                                    }
                                                    : {};

                                            return (
                                                <Box
                                                    key={sourceIndex}
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.5,
                                                        p: 1.5,
                                                        mb: 1,
                                                        bgcolor: "#FFFFFF",
                                                        border: "1px solid #E5E9F0",
                                                        borderRadius: 2,
                                                    }}
                                                >
                                                    <Bot size={20} color="#159B83" />
                                                    <Box sx={{ flex: 1 }}>
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {details.document || "Reference document"}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {details.page ? `Page ${details.page}` : "Page unavailable"}
                                                            {details.citation ? ` · ${details.citation}` : ""}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    ))}

                    {loading && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
                            <CircularProgress size={18} />
                            <Typography variant="body2" color="text.secondary">
                                FinDoc AI is thinking...
                            </Typography>
                        </Box>
                    )}
                </Box>

                {error && (
                    <Typography color="error" sx={{ mb: 2 }}>
                        {error}
                    </Typography>
                )}

                <Box sx={{ display: "flex", gap: 1 }}>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Ask a financial question..."
                        value={question}
                        disabled={loading}
                        onChange={(event) => setQuestion(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.shiftKey) {
                                event.preventDefault();
                                handleSend();
                            }
                        }}
                    />

                    <Button
                        variant="contained"
                        endIcon={<Send size={17} />}
                        disabled={!question.trim() || loading}
                        onClick={handleSend}
                    >
                        Send
                    </Button>
                </Box>
            </Paper>
        </Box>
    );
}
