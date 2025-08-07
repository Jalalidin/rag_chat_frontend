import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Plus, MessageCircle, Sparkles, Bot, User } from 'lucide-react';
import { chats } from '../lib/api';
import ChatMessage from '../components/ChatMessage';
import ChatSidebar from '../components/ChatSidebar';
import TypingIndicator from '../components/TypingIndicator';
import { Button, Input } from '../components/ui';

interface ChatMessageType {
  id: number;
  message: string;
  response: string | null;
  source_documents?: any[];
  created_at: string;
  user_id: number;
  chat_session_id: number;
}

interface StreamingMessageData {
  content: string;
}

export default function Chat() {
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [streamingMessage, setStreamingMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: chatHistory, isLoading } = useQuery<ChatMessageType[]>({
    queryKey: ['chat-history', selectedChatId],
    queryFn: () => selectedChatId ? chats.getHistory(selectedChatId) : null,
    enabled: !!selectedChatId,
    refetchInterval: 5000,
  });

  const sendMessage = useMutation({
    mutationFn: () => {
      if (!selectedChatId) {
        throw new Error('No chat selected');
      }
      return chats.sendMessage(selectedChatId, message);
    },
    onMutate: () => {
      setMessage('');
      setIsTyping(true);
    },
    onSuccess: (data) => {
      const reader = data.body?.getReader();
      if (reader) {
        const decoder = new TextDecoder();
        const read = (): Promise<void> => {
          return reader.read().then(({ done, value }) => {
            if (done) {
              setStreamingMessage('');
              setIsTyping(false);
              queryClient.invalidateQueries({ queryKey: ['chat-history', selectedChatId] });
              return;
            }
            const chunk = decoder.decode(value);
            const json = JSON.parse(chunk) as StreamingMessageData;
            setStreamingMessage((prev) => prev + json.content);
            return read();
          });
        };
        read();
      }
    },
    onError: () => {
      setStreamingMessage('');
      setIsTyping(false);
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, streamingMessage]);

  useEffect(() => {
    setStreamingMessage('');
    setIsTyping(false);
  }, [selectedChatId]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (message.trim() && !streamingMessage) {
        sendMessage.mutate();
      }
    }
  };

  const suggestedPrompts = [
    "Explain quantum computing in simple terms",
    "What are the latest trends in AI?",
    "Help me write a professional email",
    "Summarize the key points about climate change"
  ];

  return (
    <div className="flex h-screen bg-[var(--background)]">
      <ChatSidebar
        onSelectChat={setSelectedChatId}
        selectedChatId={selectedChatId}
      />

      <div className="flex-1 flex flex-col">
        {!selectedChatId ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center space-y-8 max-w-2xl">
              {/* Hero Section */}
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-[var(--primary)] to-blue-600 rounded-3xl mb-6 shadow-2xl">
                  <Sparkles className="h-10 w-10 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-[var(--foreground)] mb-4">
                  Welcome to RAG Chat
                </h1>
                <p className="text-xl text-[var(--muted-foreground)] mb-8">
                  Your intelligent AI assistant powered by advanced retrieval-augmented generation
                </p>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-center">
                  <Bot className="h-8 w-8 text-[var(--primary)] mx-auto mb-3" />
                  <h3 className="font-semibold text-[var(--foreground)] mb-2">Smart Responses</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Get accurate, contextual answers powered by advanced AI
                  </p>
                </div>
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-center">
                  <MessageCircle className="h-8 w-8 text-[var(--primary)] mx-auto mb-3" />
                  <h3 className="font-semibold text-[var(--foreground)] mb-2">Natural Conversations</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Chat naturally with context-aware responses
                  </p>
                </div>
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-center">
                  <User className="h-8 w-8 text-[var(--primary)] mx-auto mb-3" />
                  <h3 className="font-semibold text-[var(--foreground)] mb-2">Personalized</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Tailored responses based on your conversation history
                  </p>
                </div>
              </div>

              {/* Suggested Prompts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  Try asking about:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {suggestedPrompts.map((prompt, index) => (
                    <button
                      key={index}
                      className="p-3 text-left bg-[var(--muted)] hover:bg-[var(--border)] border border-[var(--border)] rounded-lg transition-colors text-sm text-[var(--foreground)]"
                      onClick={() => setMessage(prompt)}
                    >
                      "{prompt}"
                    </button>
                  ))}
                </div>
              </div>

              {/* CTA Button */}
              <Button
                onClick={() => {
                  // This would typically create a new chat
                  console.log('Create new chat');
                }}
                variant="primary"
                size="lg"
                className="shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Plus className="h-5 w-5 mr-2" />
                Start New Conversation
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="border-b border-[var(--border)] bg-[var(--card)] px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-[var(--primary)] to-blue-600 rounded-full flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--foreground)]">AI Assistant</h2>
                    <p className="text-sm text-[var(--muted-foreground)]">
                      {isTyping ? 'Typing...' : 'Online'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto p-6 space-y-6 bg-gradient-to-b from-[var(--background)] to-gray-950">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)] mx-auto"></div>
                    <p className="text-[var(--muted-foreground)]">Loading conversation...</p>
                  </div>
                </div>
              ) : (
                <>
                  {chatHistory?.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      showSourceDocuments={true}
                    />
                  ))}
                  {isTyping && !streamingMessage && <TypingIndicator />}
                  {streamingMessage && (
                    <div className="chat-message assistant-message animate-fade-in-up">
                      <div className="prose prose-invert max-w-none">
                        {streamingMessage}
                        <span className="ml-1 animate-pulse text-[var(--primary)]">▊</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-[var(--border)] bg-[var(--card)] p-6">
              <div className="max-w-4xl mx-auto">
                <form
                  onSubmit={(e: React.FormEvent) => {
                    e.preventDefault();
                    if (message.trim() && !streamingMessage) {
                      sendMessage.mutate();
                    }
                  }}
                  className="relative"
                >
                  <div className="relative">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
                      className="w-full px-4 py-3 pr-16 bg-[var(--input)] border border-[var(--border)] rounded-xl text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none transition-all duration-200"
                      rows={message.split('\n').length || 1}
                      disabled={!!streamingMessage}
                      style={{ minHeight: '52px', maxHeight: '120px' }}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={!message.trim() || !!streamingMessage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg"
                    >
                      <Send className="h-5 w-5" />
                    </Button>
                  </div>
                </form>
                
                <div className="flex items-center justify-between mt-3 text-xs text-[var(--muted-foreground)]">
                  <p>
                    RAG Chat can make mistakes. Consider checking important information.
                  </p>
                  <p>
                    {message.length}/2000
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}