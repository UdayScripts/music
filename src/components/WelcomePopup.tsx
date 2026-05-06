"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, Music } from "lucide-react";

export function WelcomePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const lastVisit = localStorage.getItem("last_visit_date");
    const today = new Date().toLocaleDateString();

    if (lastVisit !== today) {
      // Small delay for a smoother entrance after the page loads
      const timer = setTimeout(() => {
        setOpen(true);
        localStorage.setItem("last_visit_date", today);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md glass-card border-none rounded-[3rem] p-8 animate-in zoom-in-95 duration-500">
        <DialogHeader className="flex flex-col items-center space-y-6 text-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-[2rem] bg-primary/10 flex items-center justify-center animate-pulse">
              <Music className="w-10 h-10 text-primary" />
            </div>
            <div className="absolute -top-2 -right-2">
              <Sparkles className="w-6 h-6 text-primary animate-bounce" />
            </div>
          </div>
          
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-extrabold tracking-tight text-foreground/90">
              Welcome back to MelodyWave
            </DialogTitle>
            <DialogDescription className="text-muted-foreground font-medium text-sm leading-relaxed px-4">
              Your personal sanctuary for pure music. Ready to discover your next favorite track?
            </DialogDescription>
          </div>
        </DialogHeader>
        
        <div className="pt-4">
          <Button 
            onClick={() => setOpen(false)}
            className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-xl shadow-primary/20 transition-all active:scale-95"
          >
            Start Listening
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
