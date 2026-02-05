import { useGetAllPosts } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import PostCard from './PostCard';
import CreatePostButton from './CreatePostButton';
import { Loader2 } from 'lucide-react';

export default function Feed() {
  const { data: posts, isLoading } = useGetAllPosts();
  const { identity } = useInternetIdentity();

  const isAuthenticated = !!identity;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8 text-center">
        <h2 className="text-4xl font-extrabold mb-3 bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
          Share Your Memories
        </h2>
        <p className="text-muted-foreground text-lg">
          A place to share your emotional stories and connect with others
        </p>
      </div>

      {isAuthenticated && (
        <div className="mb-10 max-w-2xl mx-auto">
          <CreatePostButton />
        </div>
      )}

      {!posts || posts.length === 0 ? (
        <div className="text-center py-16 max-w-md mx-auto">
          <img
            src="/assets/generated/empty-feed.dim_400x300.png"
            alt="No memories yet"
            className="mx-auto mb-6 rounded-2xl opacity-60 shadow-lg"
          />
          <p className="text-muted-foreground text-lg">
            {isAuthenticated
              ? 'Be the first to share a memory!'
              : 'Login to share your memories and connect with others'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
          {posts.map((post, index) => (
            <div
              key={post.id.toString()}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
