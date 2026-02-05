import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserProfile, useAddComment, useReactToPost } from '../hooks/useQueries';
import type { PublicPost } from '../backend';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, Sparkles, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import UserProfileModal from './UserProfileModal';

interface PostCardProps {
  post: PublicPost;
}

const EMOJI_OPTIONS = ['❤️', '👍', '😊', '😢', '🙏', '💪'];

export default function PostCard({ post }: PostCardProps) {
  const { identity } = useInternetIdentity();
  const { data: authorProfile } = useGetUserProfile(post.author);
  const addCommentMutation = useAddComment();
  const reactToPostMutation = useReactToPost();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [showAuthorProfile, setShowAuthorProfile] = useState(false);

  const isAuthenticated = !!identity;
  const userPrincipal = identity?.getPrincipal();
  const hasUserReacted = post.reactions.some((r) => r.user.toString() === userPrincipal?.toString());

  // Convert image to blob URL when post.image changes
  useEffect(() => {
    if (post.image) {
      const url = post.image.getDirectURL();
      setImageUrl(url);
    } else {
      setImageUrl(null);
    }
  }, [post.image, post.id]);

  const handleAddComment = async () => {
    if (!commentText.trim()) return;

    try {
      await addCommentMutation.mutateAsync({
        postId: post.id,
        text: commentText,
      });
      setCommentText('');
      toast.success('Comment added!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add comment');
    }
  };

  const handleReact = async (emoji: string) => {
    if (hasUserReacted) {
      toast.error('You have already reacted to this post');
      return;
    }

    try {
      await reactToPostMutation.mutateAsync({
        postId: post.id,
        emoji,
      });
      setShowEmojiPicker(false);
      toast.success('Reaction added!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add reaction');
    }
  };

  const timestamp = new Date(Number(post.timestamp) / 1000000);
  const authorName = authorProfile?.name || 'Anonymous';
  const authorInitials = authorName.substring(0, 2).toUpperCase();

  return (
    <>
      <Card className="overflow-hidden border-border/50 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-card via-card to-card/95 h-full flex flex-col">
        <CardHeader className="pb-3 bg-gradient-to-r from-rose-50/50 to-pink-50/50 dark:from-rose-950/20 dark:to-pink-950/20">
          <div className="flex items-center gap-3">
            <Avatar
              className="h-12 w-12 cursor-pointer ring-2 ring-rose-300 dark:ring-rose-700 hover:ring-4 transition-all"
              onClick={() => setShowAuthorProfile(true)}
            >
              <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
              <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white font-bold text-base">
                {authorInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p
                className="font-bold text-base cursor-pointer hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                onClick={() => setShowAuthorProfile(true)}
              >
                {authorName}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(timestamp, { addSuffix: true })}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-4 flex-1 flex flex-col">
          <div className="flex-1">
            <h3 className="text-2xl font-extrabold mb-3 bg-gradient-to-r from-rose-700 to-pink-700 dark:from-rose-300 dark:to-pink-300 bg-clip-text text-transparent leading-tight">
              {post.title}
            </h3>
            <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed text-base line-clamp-4">
              {post.story}
            </p>
          </div>

          {imageUrl && (
            <div className="rounded-xl overflow-hidden shadow-md -mx-2">
              <img
                src={imageUrl}
                alt={post.title}
                className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}

          {post.supportiveResponse && (
            <div className="bg-gradient-to-r from-rose-100 to-pink-100 dark:from-rose-950/40 dark:to-pink-950/40 border-2 border-rose-300 dark:border-rose-700 rounded-xl p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <Sparkles className="h-5 w-5 text-rose-500 animate-pulse" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-rose-700 dark:text-rose-400 mb-1">
                    From the Community Spirit
                  </p>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {post.supportiveResponse.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 pt-2 border-t-2 border-border/50">
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => isAuthenticated && setShowEmojiPicker(!showEmojiPicker)}
                disabled={!isAuthenticated || hasUserReacted}
                className={`gap-2 font-bold hover:bg-rose-100 dark:hover:bg-rose-950/30 transition-all ${
                  hasUserReacted ? 'text-rose-600 dark:text-rose-400' : ''
                }`}
              >
                <Heart
                  className={`h-5 w-5 transition-all ${
                    hasUserReacted ? 'fill-rose-500 text-rose-500 scale-110' : ''
                  }`}
                />
                <span className="text-base">{post.reactions.length}</span>
              </Button>

              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-2 p-3 bg-popover border-2 border-rose-300 dark:border-rose-700 rounded-xl shadow-2xl z-10 flex gap-2 animate-fade-in">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleReact(emoji)}
                      className="text-3xl hover:scale-125 transition-transform p-1 hover:bg-rose-100 dark:hover:bg-rose-950/30 rounded-lg"
                      disabled={reactToPostMutation.isPending}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="gap-2 font-bold hover:bg-pink-100 dark:hover:bg-pink-950/30 transition-all"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="text-base">{post.comments.length}</span>
            </Button>
          </div>

          {post.reactions.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {post.reactions.map((reaction, idx) => (
                <span key={idx} className="text-2xl animate-bounce-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                  {reaction.emoji}
                </span>
              ))}
            </div>
          )}

          {showComments && (
            <div className="space-y-4 pt-4 border-t-2 border-border/50 animate-fade-in">
              {post.comments.map((comment, idx) => {
                const commentTimestamp = new Date(Number(comment.timestamp) / 1000000);
                return (
                  <div key={idx} className="flex gap-3 animate-slide-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <Avatar className="h-9 w-9 ring-2 ring-purple-300 dark:ring-purple-700">
                      <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
                      <AvatarFallback className="bg-gradient-to-br from-purple-400 to-pink-500 text-white text-xs font-bold">
                        {comment.author.toString().substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="bg-gradient-to-br from-muted to-muted/80 rounded-xl p-3 shadow-sm">
                        <p className="text-sm font-bold mb-1">
                          {comment.author.toString().substring(0, 8)}...
                        </p>
                        <p className="text-sm leading-relaxed">{comment.text}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 ml-3">
                        {formatDistanceToNow(commentTimestamp, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}

              {isAuthenticated && (
                <div className="flex gap-2 pt-2">
                  <Textarea
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[80px] border-2 focus:border-rose-400 dark:focus:border-rose-600 rounded-xl"
                  />
                  <Button
                    onClick={handleAddComment}
                    disabled={!commentText.trim() || addCommentMutation.isPending}
                    className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 shadow-md hover:shadow-lg transition-all h-auto px-4"
                  >
                    {addCommentMutation.isPending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {showAuthorProfile && (
        <UserProfileModal
          userPrincipal={post.author}
          onClose={() => setShowAuthorProfile(false)}
        />
      )}
    </>
  );
}
