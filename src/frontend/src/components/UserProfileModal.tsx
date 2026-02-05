import { useGetUserProfile, useGetPostsByUser } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Heart, MessageCircle } from 'lucide-react';
import { Principal } from '@icp-sdk/core/principal';
import { formatDistanceToNow } from 'date-fns';

interface UserProfileModalProps {
  userPrincipal: Principal;
  onClose: () => void;
}

export default function UserProfileModal({ userPrincipal, onClose }: UserProfileModalProps) {
  const { data: userProfile, isLoading: profileLoading } = useGetUserProfile(userPrincipal);
  const { data: userPosts, isLoading: postsLoading } = useGetPostsByUser(userPrincipal);

  const totalReactions = userPosts?.reduce((sum, post) => sum + post.reactions.length, 0) || 0;
  const userName = userProfile?.name || 'Anonymous';
  const userInitials = userName.substring(0, 2).toUpperCase();

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {profileLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20 ring-4 ring-rose-200 dark:ring-rose-800">
                  <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
                  <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white text-2xl">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <DialogTitle className="text-2xl">{userName}</DialogTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {userPosts?.length || 0} {userPosts?.length === 1 ? 'memory' : 'memories'} • {totalReactions}{' '}
                    {totalReactions === 1 ? 'reaction' : 'reactions'}
                  </p>
                </div>
              </div>
            </DialogHeader>

            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Shared Memories</h3>

              {postsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : !userPosts || userPosts.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No memories shared yet</p>
              ) : (
                <div className="space-y-4">
                  {userPosts.map((post) => {
                    const timestamp = new Date(Number(post.timestamp) / 1000000);
                    return (
                      <Card key={post.id.toString()} className="border-border/50">
                        <CardContent className="pt-6">
                          <h4 className="font-semibold mb-2">{post.title}</h4>
                          <p className="text-sm text-foreground/80 line-clamp-3 mb-3">{post.story}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Heart className="h-4 w-4" />
                              {post.reactions.length}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="h-4 w-4" />
                              {post.comments.length}
                            </span>
                            <span>•</span>
                            <span>{formatDistanceToNow(timestamp, { addSuffix: true })}</span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
