import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BeeIcon, HoneycombPattern } from "@/components/icons/BeeIcon";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10">
      {/* Honeycomb background */}
      <div className="absolute inset-0 text-primary/10 pointer-events-none">
        <HoneycombPattern className="h-full w-full" />
      </div>

      <div className="relative w-full max-w-md mx-4">
        <Card>
          <CardContent className="pt-8 pb-6 px-6 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <BeeIcon className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">404 - Lost in the Hive</h1>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              We couldn't find that page. Let’s buzz you back to safety.
            </p>
            <div className="mt-6 flex justify-center">
              <Button asChild>
                <a href="/">Return Home</a>
              </Button>
            </div>
          </CardContent>
        </Card>
        <div className="mt-8">
          <Footer />
        </div>
      </div>
    </div>
  );
}
