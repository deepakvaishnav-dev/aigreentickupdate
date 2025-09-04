import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  AlertTriangle,
  Trash2,
  Loader2,
  StickyNote,
  Calendar,
  User,
} from 'lucide-react';

interface Note {
  id: number;
  chat_contact_id: string;
  note: string;
  created_at: string;
  updated_at: string;
}

interface ContactInfo {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  userName?: string;
}

interface DeleteAlertBoxProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  note: Note | null;
  contact: ContactInfo;
  isLoading?: boolean;
}

const DeleteAlertBox: React.FC<DeleteAlertBoxProps> = ({
  isOpen,
  onClose,
  onConfirm,
  note,
  contact,
  isLoading = false,
}) => {
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return dateString;
    }
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="bg-card border-border max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <AlertDialogTitle className="text-foreground text-lg">
                Delete Note
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                This action cannot be undone.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        {note && (
          <div className="my-4 space-y-4">
            {/* Note Preview */}
            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <div className="flex items-start space-x-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center flex-shrink-0">
                  <StickyNote className="w-4 h-4 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-medium text-foreground">
                      Note Content
                    </span>
                    <Badge variant="outline" className="text-xs px-2 py-0.5">
                      ID: {note.id}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed bg-background/50 p-3 rounded border border-border/50">
                    {truncateText(note.note)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Created:</span>
                  <span className="text-foreground font-medium">
                    {formatDate(note.created_at)}
                  </span>
                </div>
                {note.updated_at !== note.created_at && (
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Updated:</span>
                    <span className="text-foreground font-medium">
                      {formatDate(note.updated_at)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-center space-x-2 mb-2">
                <User className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Contact Information
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="text-foreground font-medium">
                    {contact.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="text-foreground font-medium">
                    {contact.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contact ID:</span>
                  <span className="text-foreground font-medium font-mono text-xs">
                    {contact.id}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <AlertDialogDescription className="text-muted-foreground">
          Are you sure you want to delete this note? This will permanently
          remove the note from the contact's history and it cannot be recovered.
        </AlertDialogDescription>

        <AlertDialogFooter className="flex items-center space-x-2">
          <AlertDialogCancel
            onClick={onClose}
            disabled={isLoading}
            className="border-border hover:bg-accent"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Note
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteAlertBox;
