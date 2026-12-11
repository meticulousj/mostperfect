import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Download, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { appNavigation } from "@/lib/appNavigation";

const AppExplore = () => {
  const { pathname } = useLocation();

  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <Link to="/" className="font-serif text-xl font-semibold text-foreground">Most Perfect</Link>
          <p className="text-sm text-muted-foreground">Above Human, Proven and Verified</p>
        </div>
        <nav aria-label="Explore Most Perfect" className="mt-6 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {appNavigation.map(({ to, label, icon: Icon }) => (
            <Button key={to} asChild variant="ghost" className="h-11 justify-start px-2">
              <Link to={to} aria-current={pathname === to ? "page" : undefined}>
                <Icon className="h-4 w-4 text-primary" />
                {label}
                <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground" />
              </Link>
            </Button>
          ))}
        </nav>
        <div className="mt-6 flex flex-wrap gap-3 border-t pt-6">
          <Button asChild variant="outline" className="gap-2">
            <a href="/Verification_Blueprint.pdf" download><Download />Verification Blueprint</a>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <a href="https://freethinkinggenius.substack.com/s/thestandard" target="_blank" rel="noopener noreferrer"><Mail />The Standard<ArrowUpRight /></a>
          </Button>
        </div>
      </div>
    </footer>
  );
};

export default AppExplore;