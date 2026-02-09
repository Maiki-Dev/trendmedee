"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export function RealtimeTracker() {
  useEffect(() => {
    const channel = supabase.channel('online-users');
    
    channel
      .on('presence', { event: 'sync' }, () => {
        // Presence state synced
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track user presence
          await channel.track({ 
            online_at: new Date().toISOString(),
            page: window.location.pathname 
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return null;
}