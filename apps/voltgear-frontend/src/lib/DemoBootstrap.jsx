"use client";

import { installDemoInterceptor } from "./demoInterceptor";

// Install immediately on module load so child useEffects/SWR use it on first render
installDemoInterceptor();

export default function DemoBootstrap() {
  return null;
}
