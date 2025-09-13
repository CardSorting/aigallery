import { Search, User, Menu, Sun, Moon, Grid3X3, LogOut } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BeeIcon } from "@/components/icons/BeeIcon";

interface HeaderProps {
  onSearch?: (query: string) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  isAdmin?: boolean;
}

export default function Header({ onSearch, isDarkMode, onToggleDarkMode, isAdmin }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { data: session, status } = useSession();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
    console.log('Search triggered:', searchQuery);
  };

  const handleLogoClick = () => {
    router.push('/');
  };

  const handleAvatarClick = () => {
    if (session) {
      router.push('/profile');
    } else {
      router.push('/auth/signin');
    }
  };

  const handleGalleryClick = () => {
    if (session) {
      router.push(`/gallery/${session.user.id}`);
    } else {
      router.push('/auth/signin');
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <button 
              onClick={handleLogoClick}
              className="flex items-center hover:opacity-80 transition-opacity cursor-pointer"
              data-testid="button-logo"
            >
              <BeeIcon className="h-8 w-8 text-primary mr-2" />
              <h1 className="text-xl font-bold text-foreground">Dream Bees Art</h1>
            </button>
            {session?.user && (
              <Badge variant="secondary" className="ml-2" data-testid="badge-user">
                {session.user.name || session.user.email}
              </Badge>
            )}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-lg mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search art models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-full"
                data-testid="input-search"
              />
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/models')}
              className="hidden sm:flex"
              data-testid="button-browse-models"
            >
              Browse Models
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleDarkMode}
              data-testid="button-theme-toggle"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            {session ? (
              <>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleGalleryClick}
                  data-testid="button-gallery"
                  title="My Gallery"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleAvatarClick}
                  data-testid="button-profile"
                  title="Profile"
                >
                  <User className="h-4 w-4" />
                </Button>

                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleSignOut}
                  data-testid="button-signout"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button 
                variant="ghost" 
                onClick={() => router.push('/auth/signin')}
                data-testid="button-signin"
              >
                Sign In
              </Button>
            )}

            <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-menu">
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      {/* Branded accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-secondary to-accent" />
    </header>
  );
}