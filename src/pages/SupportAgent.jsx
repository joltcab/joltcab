import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import AgentMessageBubble from "@/components/verification/AgentMessageBubble";
import {
  LifeBuoy, Send, Plus, MessageSquare, Loader2, ArrowLeft, Menu, X, Wrench
} from "lucide-react";
import { Link } from "react-router-dom";

export default function SupportAgent() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) { base44.auth.redirectToLogin(createPageUrl("SupportAgent")); return; }
        const me = await base44.auth.me();
        if (me.role !== "admin") {
          toast({ variant: "destructive", title: "Acceso denegado", description: "Solo administradores." });
          window.location.href = createPageUrl("Home");
          return;
        }
        setUser(me);
      } catch {
        base44.auth.redirectToLogin(createPageUrl("SupportAgent"));
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  useEffect(() => {
    if (!activeConvId) return;
    const unsubscribe = base44.agents.subscribeToConversation(activeConvId, (data) => {
      setMessages(data.messages || []);
    });
    return () => unsubscribe();
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const convs = await base44.agents.listConversations({ agent_name: "support_agent" });
      setConversations(convs || []);
    } catch (err) {
      console.error("Error loading conversations:", err);
    }
  };

  const handleNewConversation = async () => {
    try {
      const conv = await base44.agents.createConversation({
        agent_name: "support_agent",
        metadata: { name: `Soporte ${new Date().toLocaleString()}`, description: "Sesión de soporte" }
      });
      setConversations(prev => [conv, ...prev]);
      setActiveConvId(conv.id);
      setMessages([]);
      setSidebarOpen(false);
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo crear la conversación." });
    }
  };

  const handleSelectConversation = async (convId) => {
    try {
      const conv = await base44.agents.getConversation(convId);
      setActiveConvId(convId);
      setMessages(conv.messages || []);
      setSidebarOpen(false);
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo cargar la conversación." });
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !activeConvId) return;

    const conv = conversations.find(c => c.id === activeConvId);
    if (!conv) return;

    const userMsg = input.trim();
    setInput("");
    setSending(true);

    try {
      await base44.agents.addMessage(conv, { role: "user", content: userMsg });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo enviar el mensaje." });
      setInput(userMsg);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex overflow-hidden">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-80 bg-card border-r border-border flex flex-col transition-transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-4 border-b border-border flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-primary" />
          <div className="flex-1">
            <h1 className="text-sm font-bold text-foreground">Agente de Soporte</h1>
            <p className="text-xs text-muted-foreground">Problemas técnicos y financieros</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 hover:bg-muted rounded">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="p-3">
          <button
            onClick={handleNewConversation}
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> Nueva consulta
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
          {conversations.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">No hay conversaciones aún</p>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => handleSelectConversation(conv.id)}
                className={`w-full flex items-start gap-2 p-3 rounded-lg text-left transition-colors ${activeConvId === conv.id ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"}`}
              >
                <MessageSquare className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {conv.metadata?.name || "Soporte"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {conv.metadata?.description || ""}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main chat area */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-border bg-card px-4 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1 hover:bg-muted rounded">
            <Menu className="w-5 h-5 text-muted-foreground" />
          </button>
          <LifeBuoy className="w-5 h-5 text-primary" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-foreground">
              {conversations.find(c => c.id === activeConvId)?.metadata?.name || "Selecciona o crea una conversación"}
            </h2>
          </div>
          <Link
            to="/TenantSupportConsole"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Wrench className="w-4 h-4" /> Consola de diagnóstico
          </Link>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!activeConvId ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-3 max-w-sm">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <LifeBuoy className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Agente de Soporte IA</h3>
                <p className="text-sm text-muted-foreground">
                  Crea una conversación para investigar y resolver problemas: pagos duplicados, ganancias no
                  repartidas, viajes atascados, problemas de suscripción, y más.
                </p>
                <div className="flex flex-wrap gap-2 justify-center pt-2">
                  {["Pago duplicado", "Ganancia no repartida", "Viaje atascado", "Problema de suscripción"].map(tag => (
                    <span key={tag} className="text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full">{tag}</span>
                  ))}
                </div>
                <button
                  onClick={handleNewConversation}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors mt-2"
                >
                  <Plus className="w-4 h-4" /> Iniciar consulta
                </button>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <AgentMessageBubble key={i} message={msg} />
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3">
                    <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        {activeConvId && (
          <div className="border-t border-border bg-card p-4">
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Describe el problema... (ej: El conductor X no recibió el pago del viaje Y, o verificar pagos duplicados de la empresa Z)"
                className="flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring max-h-32"
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || sending}
                className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors flex-shrink-0"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}