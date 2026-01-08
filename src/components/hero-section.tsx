import * as React from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from "@/components/ui/button"; 
import { authClient } from "@/lib/auth-client"; 

const MoonIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
);

const SunIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></svg>
);

export default function HeroSection() {
  const [isDark, setIsDark] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    setMounted(true);
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  // Prevent hydration mismatch
  if (!mounted) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif; }
      `}</style>

      <section className="relative w-full min-h-screen transition-colors duration-300 bg-white dark:bg-[#020617] text-slate-900 dark:text-slate-100 pb-44 overflow-hidden">
        
        <div className="absolute inset-0 pointer-events-none z-0">
            <div className="absolute inset-0 bg-[url('https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/hero/gridBackground.png')] bg-cover bg-center bg-no-repeat h-full w-full opacity-100 dark:invert dark:opacity-20"></div>
        </div>

        <nav className="relative z-10 flex items-center justify-between p-4 md:px-16 lg:px-24 xl:px-32 md:py-6 w-full">
          <div className="flex items-center gap-2">
            <svg className="w-10 h-10 text-slate-900 dark:text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            <span className="text-xl font-bold tracking-tight hidden md:block">PromptVault</span>
          </div>

          <button
            onClick={toggleTheme}
            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 p-2 rounded-full border border-slate-200 dark:border-slate-700"
          >
            {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          </button>
        </nav>

        <div className="relative z-10 flex flex-col items-center">
          <div className="flex items-center gap-2 border border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-full w-max mx-auto px-4 py-2 mt-40 md:mt-32 hover:border-slate-400 dark:hover:border-slate-600 transition-colors cursor-pointer group">
            <span className="text-slate-600 dark:text-slate-300">New: Stack-based categorization</span>
            <button className="flex items-center gap-1 font-medium text-slate-900 dark:text-white">
              <svg width="19" height="19" viewBox="0 0 19 19" fill="none" className="stroke-slate-900 dark:stroke-white group-hover:translate-x-1 transition-transform">
                <path d="M3.959 9.5h11.083m0 0L9.501 3.958M15.042 9.5l-5.541 5.54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <h1 className="text-4xl md:text-7xl font-medium max-w-[900px] text-center mx-auto mt-8 text-slate-900 dark:text-white">
            Organize & Enhance your Prompt Library
          </h1>

          <p className="text-sm md:text-base mx-auto max-w-2xl text-center mt-6 max-md:px-4 text-slate-600 dark:text-slate-400">
            Stop losing your best AI inputs. Categorize prompts by tech stack, 
            enhance their quality automatically, and build a vault that scales with your projects.
          </p>

          <div className="mx-auto w-full flex flex-col sm:flex-row items-center justify-center gap-3 mt-8 px-4">
            <Button 
              asChild 
              disabled={isPending} 
              className="w-full sm:w-auto rounded-full px-10 py-6 text-base font-medium shadow-lg hover:scale-105 transition-transform"
            >
              <Link to={session ? "/dashboard" : "/login"}>
                {isPending ? "Checking session..." : "Access Vault"}
              </Link>
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3 opacity-70">
             {['React', 'Next.js', 'TanStack', 'Python', 'Tailwind'].map((stack) => (
                <span key={stack} className="px-3 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900">
                    {stack}
                </span>
             ))}
          </div>
        </div>
      </section>
    </>
  );
}