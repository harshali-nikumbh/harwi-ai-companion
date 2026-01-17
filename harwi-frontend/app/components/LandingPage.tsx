"use client";

import React from "react";

type LandingPageProps = {
  children: React.ReactNode;
};

export default function LandingPage({ children }: LandingPageProps) {
  return <>{children}</>;
}
