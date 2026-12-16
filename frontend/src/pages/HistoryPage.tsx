
import { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Paper,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Tooltip,
} from "@mui/material";

import {
    MessageCircle,
    Trash2,
    Clock,
    ArrowRight,
} from "lucide-react";

import {
    type ChatConversation,
    getConversations,
    deleteConversation,
} from "../services/chatHistory";

interface HistoryPageProps {
    onOpenConversation: (conversation: ChatConversation) => void;
    onConversationDeleted: (id: string) => void;
}

export default function HistoryPage({
    onOpenConversation,
    onConversationDeleted,
}: HistoryPageProps) {
    const [conversations, setConversations] = useState<ChatConversation[]>([]);

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const [conversationToDelete, setConversationToDelete] =
        useState<string | null>(null);

    const loadConversations = () => {
        setConversations(getConversations());
    };

    useEffect(() => {
        loadConversations();
    }, []);

    const handleDelete = () => {
        if (!conversationToDelete) return;

        deleteConversation(conversationToDelete);
        onConversationDeleted(conversationToDelete);

        if (
            localStorage.getItem("findoc-ai-active-chat-id") ===
            conversationToDelete
        ) {
            localStorage.removeItem("findoc-ai-active-chat-id");
        }

        setDeleteDialogOpen(false);
        setConversationToDelete(null);

        loadConversations();
    };

    const handleCloseDialog = () => {
        setDeleteDialogOpen(false);
        setConversationToDelete(null);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <Box>
            {/* Page Heading */}
            <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: "#172033" }}
            >
                Chat History
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
                View and continue your previous conversations.
            </Typography>

            {/* Empty State */}
            {conversations.length === 0 ? (
                <Paper
                    elevation={0}
                    sx={{
                        maxWidth: 850,
                        p: 5,
                        textAlign: "center",
                        border: "1px solid #E5E9F0",
                        borderRadius: 3,
                    }}
                >
                    <MessageCircle size={42} color="#159B83" />

                    <Typography
                        variant="h6"
                        sx={{ mt: 2, fontWeight: 700 }}
                    >
                        No conversations yet
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        Your AI Assistant conversations will appear here.
                    </Typography>
                </Paper>
            ) : (
                /* Conversation List */
                <Box
                    sx={{
                        maxWidth: 850,
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                    }}
                >
                    {conversations.map((conversation) => {
                        const questionCount = conversation.messages.filter(
                            (message) => message.role === "user"
                        ).length;

                        const answerCount = conversation.messages.filter(
                            (message) => message.role === "assistant"
                        ).length;

                        return (
                            <Paper
                                key={conversation.id}
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    border: "1px solid #E5E9F0",
                                    borderRadius: 3,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 2,
                                    transition: "border-color 0.2s ease",
                                    "&:hover": {
                                        borderColor: "#159B83",
                                    },
                                }}
                            >
                                {/* Conversation Icon */}
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "#EAF6F3",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                    }}
                                >
                                    <MessageCircle
                                        color="#159B83"
                                        size={22}
                                    />
                                </Box>

                                {/* Conversation Details */}
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {conversation.title}
                                    </Typography>

                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                            gap: 1,
                                            mt: 0.5,
                                        }}
                                    >
                                        <Clock
                                            size={14}
                                            color="#8491AB"
                                        />

                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                        >
                                            {formatDate(conversation.updatedAt)}
                                        </Typography>

                                        <Tooltip
                                            title={`${questionCount} questions · ${answerCount} answers`}
                                            arrow
                                        >
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ cursor: "help" }}
                                            >
                                                · {conversation.messages.length} messages
                                            </Typography>
                                        </Tooltip>
                                    </Box>
                                </Box>

                                {/* Open Conversation */}
                                <Button
                                    size="small"
                                    endIcon={<ArrowRight size={16} />}
                                    onClick={() =>
                                        onOpenConversation(conversation)
                                    }
                                >
                                    Open
                                </Button>

                                {/* Delete Conversation */}
                                <IconButton
                                    color="error"
                                    aria-label="Delete conversation"
                                    onClick={() => {
                                        setConversationToDelete(
                                            conversation.id
                                        );
                                        setDeleteDialogOpen(true);
                                    }}
                                >
                                    <Trash2 size={18} />
                                </IconButton>
                            </Paper>
                        );
                    })}
                </Box>
            )}

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={handleCloseDialog}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Delete conversation?
                </DialogTitle>

                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this conversation?
                        This action cannot be undone.
                    </DialogContentText>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={handleCloseDialog}
                        color="inherit"
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleDelete}
                        color="error"
                        variant="contained"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
