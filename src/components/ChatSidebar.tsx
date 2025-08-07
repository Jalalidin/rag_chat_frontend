import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, MessageCircle, Search, MoreHorizontal, Trash2, Edit3, Clock } from 'lucide-react';
import { chats } from '../lib/api';
import { formatDate } from '../lib/utils';
import { Button, Input, Modal, Tooltip } from './ui';

interface ChatSidebarProps {
  onSelectChat: (chatId: number) => void;
  selectedChatId: number | null;
}

export default function ChatSidebar({ onSelectChat, selectedChatId }: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<number | null>(null);

  const { data: chatTree, refetch, isLoading } = useQuery({
    queryKey: ['chat-tree'],
    queryFn: chats.getTree,
  });

  const createChat = useMutation({
    mutationFn: () => chats.create('New Chat'),
    onSuccess: (newChat) => {
      refetch();
      onSelectChat(newChat.id);
    },
  });

  const deleteChat = useMutation({
    mutationFn: (chatId: number) => chats.delete(chatId),
    onSuccess: () => {
      refetch();
      setShowDeleteModal(false);
      setChatToDelete(null);
      if (selectedChatId === chatToDelete) {
        onSelectChat(null);
      }
    },
  });

  const filteredChats = chatTree?.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleDeleteClick = (chatId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setChatToDelete(chatId);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (chatToDelete) {
      deleteChat.mutate(chatToDelete);
    }
  };

  return (
    <>
      <div className="w-80 border-r border-[var(--border)] bg-[var(--background)] flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)]">
          <Button
            onClick={() => createChat.mutate()}
            variant="primary"
            fullWidth
            loading={createChat.isPending}
            className="new-chat-button mb-4"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Chat
          </Button>

          {/* Search */}
          <Input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            className="text-sm"
          />
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-auto p-4">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton h-16 rounded-xl"></div>
              ))}
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-[var(--muted-foreground)] mx-auto mb-4" />
              <p className="text-[var(--muted-foreground)] text-sm">
                {searchQuery ? 'No chats found' : 'No conversations yet'}
              </p>
              <p className="text-[var(--muted-foreground)] text-xs mt-1">
                {searchQuery ? 'Try a different search term' : 'Start a new chat to begin'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  className={`chat-item group ${
                    selectedChatId === chat.id ? 'active' : ''
                  }`}
                  onClick={() => onSelectChat(chat.id)}
                >
                  <div className="flex items-center flex-1 min-w-0">
                    <MessageCircle className="h-4 w-4 mr-3 text-[var(--muted-foreground)] flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-[var(--foreground)] truncate">
                        {chat.title}
                      </div>
                      <div className="flex items-center text-xs text-[var(--muted-foreground)] mt-1">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatDate(chat.updated_at)}
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1">
                    <Tooltip content="Edit chat">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // TODO: Implement edit functionality
                        }}
                        className="p-1 hover:bg-[var(--muted)] rounded text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      >
                        <Edit3 className="h-3 w-3" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Delete chat">
                      <button
                        onClick={(e) => handleDeleteClick(chat.id, e)}
                        className="p-1 hover:bg-red-500/20 rounded text-[var(--muted-foreground)] hover:text-red-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border)]">
          <div className="text-xs text-[var(--muted-foreground)] text-center">
            {filteredChats.length} conversation{filteredChats.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Conversation"
      >
        <div className="space-y-4">
          <p className="text-[var(--foreground)]">
            Are you sure you want to delete this conversation? This action cannot be undone.
          </p>
          <div className="flex space-x-3 justify-end">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              loading={deleteChat.isPending}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}