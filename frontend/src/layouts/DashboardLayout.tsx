
import { useState } from "react";
import {
    Box,
    Typography,
    Divider,
    Card,
    CardContent,
    Button,
} from "@mui/material";
import {
    LayoutDashboard,
    MessageCircle,
    Calculator,
    History,
    Settings,
    Wallet,
    ChevronLeft,
    Menu,
} from "lucide-react";

import AssistantPage from "../pages/AssistantPage";
import CalculatorPage from "../pages/CalculatorPage";
import HistoryPage from "../pages/HistoryPage";

import {
    type ChatConversation,
    getConversationById,
} from "../services/chatHistory";

const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "AI Assistant", icon: MessageCircle },
    { label: "Calculators", icon: Calculator },
    { label: "History", icon: History },
];

const ACTIVE_CHAT_KEY = "findoc-ai-active-chat-id";

export default function DashboardLayout() {
    const [activeMenu, setActiveMenu] = useState("Dashboard");
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const [selectedConversation, setSelectedConversation] =
        useState<ChatConversation | null>(() => {
            const id = localStorage.getItem(ACTIVE_CHAT_KEY);
            return id ? getConversationById(id) : null;
        });

    const handleOpenConversation = (conversation: ChatConversation) => {
        setSelectedConversation(conversation);
        localStorage.setItem(ACTIVE_CHAT_KEY, conversation.id);
        setActiveMenu("AI Assistant");
    };

    const handleConversationSaved = (id: string) => {
        localStorage.setItem(ACTIVE_CHAT_KEY, id);

        const conversation = getConversationById(id);

        if (conversation) {
            setSelectedConversation(conversation);
        }
    };

    const handleNewConversation = () => {
        localStorage.removeItem(ACTIVE_CHAT_KEY);
        setSelectedConversation(null);
        setActiveMenu("AI Assistant");
    };

    const handleConversationDeleted = (id: string) => {
        if (selectedConversation?.id === id) {
            setSelectedConversation(null);
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#F5F7FB" }}>
            {/* Fixed Sidebar */}
            <Box
                component="aside"
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: sidebarOpen ? 250 : 76,
                    bgcolor: "#101B35",
                    color: "#FFFFFF",
                    display: "flex",
                    flexDirection: "column",
                    p: 2,
                    transition: "width 0.25s ease",
                    overflowX: "hidden",
                    zIndex: 1200,
                }}
            >
                {/* Brand */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: sidebarOpen ? "space-between" : "center",
                        minHeight: 48,
                        mb: 5,
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Wallet color="#35C6B0" size={28} />
                        {sidebarOpen && (
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                FinDoc AI
                            </Typography>
                        )}
                    </Box>

                    <Box
                        component="button"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label="Toggle sidebar"
                        sx={{
                            display: sidebarOpen ? "flex" : "none",
                            border: 0,
                            bgcolor: "transparent",
                            color: "#AAB5C9",
                            cursor: "pointer",
                            p: 0.5,
                        }}
                    >
                        <ChevronLeft size={19} />
                    </Box>
                </Box>

                {/* Expand button */}
                {!sidebarOpen && (
                    <Box
                        component="button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Expand sidebar"
                        sx={{
                            border: 0,
                            bgcolor: "transparent",
                            color: "#AAB5C9",
                            cursor: "pointer",
                            mb: 3,
                        }}
                    >
                        <Menu size={20} />
                    </Box>
                )}

                {sidebarOpen && (
                    <Typography variant="caption" sx={{ color: "#8491AB", mb: 2, px: 1 }}>
                        WORKSPACE
                    </Typography>
                )}

                {/* Navigation */}
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeMenu === item.label;

                    return (
                        <Box
                            key={item.label}
                            component="button"
                            onClick={() => setActiveMenu(item.label)}
                            title={!sidebarOpen ? item.label : undefined}
                            sx={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: sidebarOpen ? "flex-start" : "center",
                                gap: 2,
                                p: 1.5,
                                mb: 1,
                                border: 0,
                                borderRadius: 2,
                                cursor: "pointer",
                                textAlign: "left",
                                color: isActive ? "#FFFFFF" : "#AAB5C9",
                                bgcolor: isActive ? "#263754" : "transparent",
                                "&:hover": {
                                    bgcolor: "#263754",
                                    color: "#FFFFFF",
                                },
                            }}
                        >
                            <Icon size={19} />
                            {sidebarOpen && (
                                <Typography sx={{ fontSize: 14, fontWeight: isActive ? 600 : 400 }}>
                                    {item.label}
                                </Typography>
                            )}
                        </Box>
                    );
                })}

                <Box sx={{ flex: 1 }} />

                <Divider sx={{ borderColor: "#293753", mb: 2 }} />

                {/* Settings */}
                <Box
                    component="button"
                    onClick={() => setActiveMenu("Settings")}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: sidebarOpen ? "flex-start" : "center",
                        gap: 2,
                        p: 1.5,
                        border: 0,
                        borderRadius: 2,
                        color: "#AAB5C9",
                        bgcolor: "transparent",
                        cursor: "pointer",
                        "&:hover": {
                            bgcolor: "#263754",
                            color: "#FFFFFF",
                        },
                    }}
                >
                    <Settings size={19} />
                    {sidebarOpen && <Typography sx={{ fontSize: 14 }}>Settings</Typography>}
                </Box>
            </Box>

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    ml: sidebarOpen ? "250px" : "76px",
                    minHeight: "100vh",
                    p: { xs: 2, md: 4 },
                    transition: "margin-left 0.25s ease",
                }}
            >
                {activeMenu === "AI Assistant" ? (
                    <Box>
                        {selectedConversation && selectedConversation.messages.length > 0 && (
    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button variant="outlined" onClick={handleNewConversation}>
            + New Chat
        </Button>
    </Box>
)}

                        <AssistantPage
                            selectedConversation={selectedConversation}
                            onConversationSaved={handleConversationSaved}
                        />
                    </Box>
                ) : activeMenu === "Calculators" ? (
                    <CalculatorPage />
                ) : activeMenu === "History" ? (
                    <HistoryPage onOpenConversation={handleOpenConversation}
                        onConversationDeleted={handleConversationDeleted}
                    />
                ) : activeMenu === "Settings" ? (
                    <Typography variant="h4" sx={{ fontWeight: 700, color: "#172033" }}>
                        Settings
                    </Typography>
                ) : (
                    <>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: "#172033" }}>
                            Welcome to FinDoc AI
                        </Typography>

                        <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
                            Your personal financial knowledge assistant.
                        </Typography>

                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                            Quick Access
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: 3,
                            }}
                        >
                            <Card elevation={0} sx={{ borderRadius: 3 }}>
                                <CardContent sx={{ p: 3 }}>
                                    <MessageCircle size={30} color="#2878D0" />
                                    <Typography variant="h6" sx={{ mt: 2, fontWeight: 700 }}>
                                        AI Assistant
                                    </Typography>
                                    <Typography color="text.secondary" sx={{ my: 2 }}>
                                        Ask questions about personal finance and financial concepts.
                                    </Typography>
                                    <Button onClick={() => setActiveMenu("AI Assistant")}>
                                        Explore
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card elevation={0} sx={{ borderRadius: 3 }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Calculator size={30} color="#159B83" />
                                    <Typography variant="h6" sx={{ mt: 2, fontWeight: 700 }}>
                                        EMI Calculator
                                    </Typography>
                                    <Typography color="text.secondary" sx={{ my: 2 }}>
                                        Calculate monthly loan payments and total interest.
                                    </Typography>
                                    <Button onClick={() => setActiveMenu("Calculators")}>
                                        Calculate
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card elevation={0} sx={{ borderRadius: 3 }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Wallet size={30} color="#A16BD5" />
                                    <Typography variant="h6" sx={{ mt: 2, fontWeight: 700 }}>
                                        SIP Calculator
                                    </Typography>
                                    <Typography color="text.secondary" sx={{ my: 2 }}>
                                        Estimate potential returns from monthly investments.
                                    </Typography>
                                    <Button onClick={() => setActiveMenu("Calculators")}>
                                        Calculate
                                    </Button>
                                </CardContent>
                            </Card>
                        </Box>
                    </>
                )}
            </Box>
        </Box>
    );
}
