"use server";
import AppSidebar from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";


export default async function chatLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <div>
      <SidebarProvider>
        <AppSidebar />
       <main className="relative flex-1 bg-slate-50 dark:bg-[#09090b] min-h-screen">
  
  {/* --- FIXED BACKGROUND LAYER --- */}
  {/* 'fixed inset-0' locks this div to the edges of the screen so it never scrolls. */}
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    
    {/* Center primary blue glow */}
    <div 
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-blue-400/40 dark:bg-blue-600/20 rounded-full blur-[100px] md:blur-[150px] animate-pulse"
      style={{ animationDuration: '6s' }}
    />
    
    {/* Secondary subtle purple/blue offset glow */}
    <div 
      className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[200px] md:w-[400px] h-[200px] md:h-[400px] bg-indigo-300/30 dark:bg-indigo-500/20 rounded-full blur-[80px] md:blur-[120px] animate-pulse"
      style={{ animationDuration: '8s', animationDelay: '2s' }}
    />
    
  </div>

  {/* --- SCROLLING FOREGROUND CONTENT --- */}
  {/* The z-10 ensures your content is clickable and sits safely above the fixed background */}
  <div className="relative z-10 flex flex-col w-full h-full">
    <div className="p-4"> 
      <SidebarTrigger />
    </div>
    {children}
  </div>
  
</main>
      </SidebarProvider>
    </div>
  );
}
