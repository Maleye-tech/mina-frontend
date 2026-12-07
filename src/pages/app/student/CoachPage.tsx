import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bot,
  ChevronRight,
  LoaderCircle,
  Plus,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { Badge, Button, Card } from "../../../components/ui/Primitives";
import { PageHeader } from "../../../components/dashboard/Common";
import { Markdown } from "../../../lib/markdown";
import {
  coachesService,
  type CoachStatus,
  type CoachSessionItem,
  type CoachMessageItem,
} from "../../../services/coachesService";
import { errorMessage } from "../../../lib/api";
import { useAuthStore } from "../../../store/authStore";
import type { Coach } from "../../../types/coach";

export function CoachPage() {
  const currentUser = useAuthStore((s) => s.user);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [status, setStatus] = useState<CoachStatus | null>(null);
  const [sessions, setSessions] = useState<CoachSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState("");
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const messages: CoachMessageItem[] = activeSession?.messages ?? [];

  const loadInitial = useCallback(async () => {
    setError("");
    try {
      const [coachList, coachStatus, sessionList] = await Promise.allSettled([
        coachesService.list().catch(() => []),
        coachesService.status().catch(() => null),
        coachesService.listSessions().catch(() => []),
      ]);

      if (coachList.status === "fulfilled") {
        setCoaches(coachList.value);
      }
      if (coachStatus.status === "fulfilled" && coachStatus.value) {
        setStatus(coachStatus.value);
      }
      if (sessionList.status === "fulfilled") {
        const list = sessionList.value;
        setSessions(list);
        if (list.length > 0 && activeSessionId === null) {
          setActiveSessionId(list[0].id);
        }
      }
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [activeSessionId]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleStartConversation = async (coach?: Coach) => {
    setError("");
    try {
      const title = coach ? `Session avec ${coach.name}` : "Conseils d’études Mina";
      const newSession = await coachesService.createSession(title);
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    const text = inputText.trim();
    setInputText("");
    setError("");

    let targetSessionId = activeSessionId;

    try {
      setSending(true);

      // Si aucune session active, en créer une d'abord
      if (targetSessionId === null) {
        const newSession = await coachesService.createSession(text.slice(0, 48));
        targetSessionId = newSession.id;
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
      }

      const res = await coachesService.sendMessageToSession(targetSessionId, text);

      // Mettre à jour la session dans la liste avec les nouveaux messages
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === targetSessionId) {
            const existingMsgs = s.messages ?? [];
            const newMsgs = [...existingMsgs];
            if (res.user_message && !existingMsgs.some((m) => m.id === res.user_message?.id)) {
              newMsgs.push(res.user_message);
            }
            if (res.assistant_message && !existingMsgs.some((m) => m.id === res.assistant_message?.id)) {
              newMsgs.push(res.assistant_message);
            }
            return { ...s, messages: newMsgs, title: s.title === "Conseils d’études Mina" ? text.slice(0, 48) : s.title };
          }
          return s;
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Coach IA & Copilote"
        title="Ton copilote d’études Mina"
        description="Pose tes questions médicales, perfectionne ta méthode de révision et analyse tes blocages."
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => void handleStartConversation()}
            disabled={sending}
          >
            <Plus size={14} className="mr-1.5" />
            Nouvelle session
          </Button>
        }
      />

      {status && !status.configured && (
        <Card className="!border-amber-200 bg-amber-50/70 p-4 dark:!border-amber-500/20 dark:bg-amber-500/10">
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
            Le service Coach IA (Bakeli AI) n’est pas encore activé sur ce serveur (clé manquante).
          </p>
        </Card>
      )}

      {error && (
        <Card className="!border-red-200 bg-red-50/50 p-4 dark:!border-red-500/20 dark:bg-red-500/10">
          <p className="text-xs font-bold text-red-600 dark:text-red-400">{error}</p>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Left Column: Coaches / Past Conversations */}
        <div className="space-y-4 lg:col-span-1">
          <Card className="p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
              Coaches disponibles
            </h3>
            <div className="mt-3 space-y-2">
              {coaches.length === 0 ? (
                <div
                  onClick={() => void handleStartConversation()}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-line p-3 transition hover:border-mina dark:border-white/10"
                >
                  <div className="rounded-lg bg-mina/10 p-2 text-mina">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold">Mina AI Coach</p>
                    <p className="text-[10px] text-slate-400">Tuteur intelligent 24/7</p>
                  </div>
                </div>
              ) : (
                coaches.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => void handleStartConversation(c)}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-line p-3 transition hover:border-mina dark:border-white/10"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="rounded-lg bg-mina/10 p-2 text-mina">
                        <Bot size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">{c.name}</p>
                        <p className="text-[10px] text-slate-400">{c.specialty ?? "Coach Mina"}</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-400" />
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
              Historique des sessions (DB)
            </h3>
            <div className="mt-3 space-y-2">
              {sessions.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-3">
                  Aucune session enregistrée
                </p>
              ) : (
                sessions.map((conv) => {
                  const lastMsg = conv.messages?.[conv.messages.length - 1];
                  const preview = lastMsg?.body;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => setActiveSessionId(conv.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition ${
                        activeSession?.id === conv.id
                          ? "border-mina bg-mina/5 dark:bg-mina/10"
                          : "border-line hover:border-slate-300 dark:border-white/10"
                      }`}
                    >
                      <p className="text-xs font-extrabold truncate">
                        {conv.title}
                      </p>
                      {preview && (
                        <p className="mt-1 text-[11px] text-slate-400 truncate">
                          {preview}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Chat Window */}
        <div className="lg:col-span-3">
          <Card className="flex flex-col h-[600px] p-0 overflow-hidden">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-tr from-mina to-teal-400 p-2 text-white">
                  <Bot size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold">
                    {activeSession?.title ?? "Mina Copilote IA"}
                  </h3>
                  <p className="text-[10px] font-semibold text-teal-600 dark:text-teal-400">
                    {status?.configured ? `Connecté (Contextuel) · ${status.model}` : "En attente de configuration IA"}
                  </p>
                </div>
              </div>
              <Badge tone={status?.configured ? "teal" : "amber"}>
                {status?.configured ? "Connecté" : "Hors service"}
              </Badge>
            </div>

            {/* Chat Body */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-panel/40"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
                  <div className="rounded-2xl bg-mina/10 p-3 text-mina">
                    <Sparkles size={28} />
                  </div>
                  <h4 className="text-sm font-extrabold">Que souhaites-tu travailler aujourd’hui ?</h4>
                  <p className="text-xs text-slate-500 max-w-sm">
                    Pose une question sur une pathologie, un traitement, ou demande une explication détaillée d'un mécanisme biologique. Le coach s'adapte à ton profil.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 mt-2">
                    {[
                      "Explique-moi l'insuffisance cardiaque",
                      "Méthode pour retenir les antibiotiques",
                      "Conseils pour gérer le stress avant l'épreuve",
                    ].map((prompt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setInputText(prompt)}
                        className="rounded-xl border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 transition hover:border-mina dark:border-white/10 dark:bg-panel dark:text-slate-300"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => {
                  const isMe = m.role === "user";
                  return (
                    <div
                      key={m.id}
                      className={`flex gap-3 ${isMe ? "justify-end" : "justify-start"}`}
                    >
                      {!isMe && (
                        <div className="flex-shrink-0 rounded-xl bg-mina/10 p-2 text-mina h-8 w-8 flex items-center justify-center">
                          <Bot size={16} />
                        </div>
                      )}
                      <div
                        className={`max-w-[75%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                          isMe
                            ? "bg-mina text-white rounded-br-sm"
                            : "bg-white border border-line text-slate-800 dark:border-white/10 dark:bg-panel dark:text-slate-200 rounded-bl-sm"
                        }`}
                      >
                        {isMe ? <p>{m.body}</p> : <Markdown content={m.body} />}
                        <span
                          className={`mt-1.5 block text-[9px] font-bold ${
                            isMe ? "text-white/70" : "text-slate-400"
                          }`}
                        >
                          {m.created_at
                            ? new Date(m.created_at).toLocaleTimeString("fr-FR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                      {isMe && (
                        <div className="flex-shrink-0 rounded-xl bg-slate-200 p-2 text-slate-700 h-8 w-8 flex items-center justify-center dark:bg-white/10 dark:text-slate-300">
                          {currentUser?.name?.[0]?.toUpperCase() ?? <User size={16} />}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => void handleSendMessage(e)}
              className="flex items-center gap-2 border-t border-line p-3 dark:border-white/10 bg-white dark:bg-panel"
            >
              <input
                type="text"
                placeholder="Pose ta question au coach Mina…"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={sending}
                className="flex-1 rounded-xl border border-line bg-transparent px-4 py-2.5 text-xs font-semibold outline-none focus:border-mina dark:border-white/10"
              />
              <Button type="submit" variant="primary" size="sm" disabled={!inputText.trim() || sending}>
                {sending ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
