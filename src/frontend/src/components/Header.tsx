import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetAppStats } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Heart, Moon, Sun, User, BarChart3 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useState } from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import UserProfileModal from './UserProfileModal';

export default function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const { data: stats } = useGetAppStats();
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';
  const buttonText = loginStatus === 'logging-in' ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const totalUsers = stats ? Number(stats.totalUsers) : 0;
  const totalPosts = stats ? Number(stats.totalPosts) : 0;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate({ to: '/' })}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500">
                  <Heart className="h-5 w-5 text-white fill-white" />
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
                  Memory Lane
                </h1>
              </button>

              {isAuthenticated && (
                <nav className="hidden md:flex items-center gap-2 ml-4">
                  <Button
                    variant={currentPath === '/' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => navigate({ to: '/' })}
                    className="rounded-full"
                  >
                    Feed
                  </Button>
                  <Button
                    variant={currentPath === '/analytics' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => navigate({ to: '/analytics' })}
                    className="rounded-full gap-2"
                  >
                    <BarChart3 className="h-4 w-4" />
                    Analytics
                  </Button>
                </nav>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="rounded-full"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>

              {isAuthenticated && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate({ to: '/analytics' })}
                    className="rounded-full md:hidden"
                  >
                    <BarChart3 className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowProfile(true)}
                    className="rounded-full"
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </>
              )}

              <Button
                onClick={handleAuth}
                disabled={disabled}
                className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white"
              >
                {buttonText}
              </Button>
            </div>
          </div>

          {stats && (totalUsers > 0 || totalPosts > 0) && (
            <div className="pb-3 flex justify-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30 border border-rose-200/50 dark:border-rose-800/50">
                <span className="text-lg">🌟</span>
                <span className="text-sm font-medium text-rose-900 dark:text-rose-100">
                  {totalPosts} {totalPosts === 1 ? 'memory' : 'memories'} shared by {totalUsers} {totalUsers === 1 ? 'user' : 'users'}
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      {showProfile && isAuthenticated && (
        <UserProfileModal
          userPrincipal={identity.getPrincipal()}
          onClose={() => setShowProfile(false)}
        />
      )}
    </>
  );
}
