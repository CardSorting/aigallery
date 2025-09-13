import { Github, Twitter, Mail, Heart, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BeeIcon, HexagonIcon, HoneycombPattern } from "@/components/icons/BeeIcon";
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative border-t overflow-hidden">
      {/* Honeycomb background */}
      <div className="absolute inset-0 pointer-events-none text-primary/10">
        <HoneycombPattern className="h-full w-full" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="relative py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Brand Section - Takes up more space */}
            <div className="lg:col-span-5">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <BeeIcon className="h-10 w-10 text-primary" />
                    <h3 className="text-2xl font-bold text-foreground">Dream Bees Art</h3>
                  </div>
                  <div className="w-12 h-1 bg-primary rounded-full"></div>
                </div>
                <p className="text-muted-foreground text-base leading-relaxed max-w-md">
                  Your creative hive for premium AI art models. 
                  Buzz into a world of endless artistic possibilities with our sweet collection of AI-powered creativity.
                </p>
                <div className="flex space-x-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    aria-label="GitHub"
                    asChild
                  >
                    <a href="https://github.com/dreambeesart" target="_blank" rel="noopener noreferrer">
                      <Github className="h-5 w-5" />
                    </a>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    aria-label="Twitter"
                    asChild
                  >
                    <a href="https://twitter.com/dreambeesart" target="_blank" rel="noopener noreferrer">
                      <Twitter className="h-5 w-5" />
                    </a>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="hover:bg-primary/10 hover:text-primary transition-all duration-200"
                    aria-label="Contact"
                    asChild
                  >
                    <a href="mailto:hello@dreambeesart.com">
                      <Mail className="h-5 w-5" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>

            {/* Navigation Sections */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              {/* Quick Links */}
              <div className="space-y-6">
                <div>
                    <h4 className="text-lg font-semibold text-foreground mb-6 relative">
                      The Hive
                      <div className="absolute -bottom-2 left-0 w-8 h-0.5 bg-primary/50 rounded-full"></div>
                    </h4>
                </div>
                <ul className="space-y-4">
                  <li>
                    <Link 
                      href="/" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm"
                    >
                      Explore Gallery
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href="/models" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm"
                    >
                      Browse Models
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href="/profile" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm"
                    >
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href="/auth/signin" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm"
                    >
                      Sign In
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Support */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-foreground mb-6 relative">
                    Support
                    <div className="absolute -bottom-2 left-0 w-8 h-0.5 bg-primary/50 rounded-full"></div>
                  </h4>
                </div>
                <ul className="space-y-4">
                  <li>
                    <a 
                      href="mailto:support@dreambeesart.com" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm flex items-center gap-1"
                    >
                      Contact Support
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://github.com/dreambeesart" 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm flex items-center gap-1"
                    >
                      GitHub
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>
                    <a 
                      href="/privacy" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm"
                    >
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a 
                      href="/terms" 
                      className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block text-sm"
                    >
                      Terms of Service
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="relative border-t border-border/50 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground order-2 md:order-1">
              © {currentYear} DreamBeesArt. All rights reserved.
            </p>
            <p className="text-sm text-muted-foreground flex items-center order-1 md:order-2">
              Made with <HexagonIcon className="h-4 w-4 mx-1 text-primary animate-pulse" /> by the Dream Bees
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
