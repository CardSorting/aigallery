import { Search, User, Menu, Sun, Moon, Grid3X3, LogOut, Settings, Shield, X, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BeeIcon } from "@/components/icons/BeeIcon";
import { useKeyboardNavigation } from "@/hooks/use-keyboard-navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface HeaderProps {
  onSearch?: (query: string) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  isAdmin?: boolean;
}

export default function Header({ onSearch, isDarkMode, onToggleDarkMode, isAdmin }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();
  
  // Enable keyboard navigation
  useKeyboardNavigation();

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

  const handleAdminClick = () => {
    router.push('/admin');
  };

  const handleMobileMenuClose = () => {
    setMobileMenuOpen(false);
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
              title="Home (Alt + H)"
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
                placeholder="Search art models... (Alt + S)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-full"
                data-testid="input-search"
                title="Search art models (Alt + S)"
              />
            </div>
          </form>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/models')}
              data-testid="button-browse-models"
              title="Browse Models (Alt + M)"
            >
              Browse Models
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleDarkMode}
              data-testid="button-theme-toggle"
              title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            {session ? (
              <>
                {/* User Dropdown Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="flex items-center gap-2"
                      data-testid="button-user-menu"
                    >
                      <User className="h-4 w-4" />
                      <span className="hidden lg:inline">{session.user.name || session.user.email}</span>
                      <ChevronDown className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleAvatarClick} title="Profile (Alt + P)">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleGalleryClick}>
                      <Grid3X3 className="mr-2 h-4 w-4" />
                      My Gallery
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/models')}>
                      <Settings className="mr-2 h-4 w-4" />
                      Browse Models
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleAdminClick} title="Admin Panel (Alt + A)">
                          <Shield className="mr-2 h-4 w-4" />
                          Admin Panel
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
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
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleDarkMode}
              data-testid="button-theme-toggle-mobile"
              title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-menu">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <BeeIcon className="h-6 w-6 text-primary" />
                    Dream Bees Art
                  </SheetTitle>
                  <SheetDescription>
                    Navigate through the gallery
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  {/* Search in mobile menu */}
                  <form onSubmit={handleSearch} className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="search"
                        placeholder="Search art models..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </form>
                  
                  {/* Navigation Links */}
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={() => {
                        router.push('/models');
                        handleMobileMenuClose();
                      }}
                    >
                      Browse Models
                    </Button>
                    
                    {session ? (
                      <>
                        <Button
                          variant="ghost"
                          className="w-full justify-start"
                          onClick={() => {
                            handleAvatarClick();
                            handleMobileMenuClose();
                          }}
                        >
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Button>
                        <Button
                          variant="ghost"
                          className="w-full justify-start"
                          onClick={() => {
                            handleGalleryClick();
                            handleMobileMenuClose();
                          }}
                        >
                          <Grid3X3 className="mr-2 h-4 w-4" />
                          My Gallery
                        </Button>
                        {isAdmin && (
                          <Button
                            variant="ghost"
                            className="w-full justify-start"
                            onClick={() => {
                              handleAdminClick();
                              handleMobileMenuClose();
                            }}
                          >
                            <Shield className="mr-2 h-4 w-4" />
                            Admin Panel
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-red-600 hover:text-red-700"
                          onClick={() => {
                            handleSignOut();
                            handleMobileMenuClose();
                          }}
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          Sign Out
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        onClick={() => {
                          router.push('/auth/signin');
                          handleMobileMenuClose();
                        }}
                      >
                        Sign In
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      {/* Branded accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-secondary to-accent" />
    </header>
  );
}