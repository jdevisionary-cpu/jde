import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Bot,
  Box,
  Loader2,
  MessageSquare,
  Package,
  Send,
  Truck,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Streamdown } from "streamdown";
import { trpc } from "@/lib/trpc";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const suggestedQuestions = [
  { icon: Package, text: "Show high priority sales order details" },
  { icon: Truck, text: "Open sales orders status 520" },
  { icon: Box, text: "Recent purchase orders by order date" },
  { icon: Package, text: "Top inventory items by quantity on hand" },
  { icon: Box, text: "Critical stockout risks" },
];

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-8 h-8 shrink-0 flex items-center justify-center ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={`min-w-0 break-words p-4 ${
          isUser
            ? "max-w-[90%] bg-primary text-primary-foreground md:max-w-[80%]"
            : "w-full max-w-full bg-muted"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
        ) : (
          <div className="min-w-0 max-w-full break-words text-sm prose prose-sm dark:prose-invert [&_pre]:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:[overflow-wrap:anywhere] [&_table]:!w-full [&_table]:table-fixed [&_table]:text-xs [&_th]:whitespace-normal [&_th]:break-words [&_th]:p-1 [&_th]:[overflow-wrap:anywhere] [&_td]:whitespace-normal [&_td]:break-words [&_td]:p-1 [&_td]:[overflow-wrap:anywhere]">
            <Streamdown>{message.content}</Streamdown>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Assistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const askSupplyChain = trpc.ai.askSupplyChain.useMutation();
  const isLoading = askSupplyChain.isPending;

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );
    if (!viewport) return;

    requestAnimationFrame(() => {
      viewport.scrollTop = viewport.scrollHeight;
    });
  }, [messages.length, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");

    try {
      const result = await askSupplyChain.mutateAsync({ question: userMessage });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.response },
      ]);
    } catch (error) {
      console.error("Supply chain assistant request failed:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Unable to answer this question: ${error instanceof Error ? error.message : "Unknown error"}`,
        },
      ]);
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100dvh-3rem)] min-h-0 flex-col max-md:h-[calc(100dvh-6.5rem)]">
        {/* Header */}
        <div className="mb-4 shrink-0">
          <div className="flex items-center gap-3 mb-2">
            <div className="accent-square-lg" />
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Digital Assistant</h1>
          </div>
          <p className="text-muted-foreground">
            Ask questions about your supply chain using natural language
          </p>
        </div>

        {/* Chat Area */}
        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <CardHeader className="shrink-0 border-b py-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              JDE Visionary AI
            </CardTitle>
          </CardHeader>
          <CardContent className="flex min-h-0 flex-1 flex-col p-0">
            <ScrollArea className="min-h-0 flex-1 p-4" ref={scrollAreaRef}>
              {messages.length === 0 ? (
                <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-8">
                  <div className="w-16 h-16 bg-primary/10 flex items-center justify-center mb-6">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    Welcome to the Digital Assistant
                  </h3>
                  <p className="text-sm text-muted-foreground text-center max-w-md mb-8">
                    I can help you understand your supply chain data, identify risks,
                    and provide actionable insights. Try asking me a question!
                  </p>
                  <div className="grid w-full max-w-lg gap-2">
                    <p className="text-caption">Suggested Questions</p>
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q.text}
                        onClick={() => handleSuggestedQuestion(q.text)}
                        className="flex min-w-0 items-center gap-3 p-2.5 text-left text-sm transition-colors hover:bg-muted/80"
                      >
                        <q.icon className="h-4 w-4 text-primary shrink-0" />
                        <span className="break-words">{q.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pt-4">
                  {messages.map((message, i) => (
                    <MessageBubble key={i} message={message} />
                  ))}
                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 shrink-0 flex items-center justify-center bg-muted">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="p-4 bg-muted">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Input Area */}
            <div className="shrink-0 border-t p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex items-end gap-3"
              >
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about your supply chain..."
                  aria-label="Ask the digital assistant"
                  rows={1}
                  className="max-h-32 min-h-10 flex-1 resize-none overflow-y-auto py-2 text-sm"
                  disabled={isLoading}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();
                      void handleSend();
                    }
                  }}
                />
                <Button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send question"
                  className="shrink-0"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
