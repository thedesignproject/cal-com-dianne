"use client";

import { useRouter } from "next/navigation";

import {
  WireframeAvailability,
  WireframeBookingLink,
  WireframeCalendar,
  WireframeDashboard,
  WireframeEventType,
  WireframeInviteDecision,
  WireframeRole,
  WireframeSignUp,
  WireframeTeamInvite,
} from "./wireframe-steps";

const STEPS = [
  { slug: "signup", component: WireframeSignUp },
  { slug: "role", component: WireframeRole },
  { slug: "calendar", component: WireframeCalendar },
  { slug: "availability", component: WireframeAvailability },
  { slug: "event-type", component: WireframeEventType },
  { slug: "link", component: WireframeBookingLink },
  { slug: "invite", component: WireframeInviteDecision },
  { slug: "team", component: WireframeTeamInvite },
  { slug: "dashboard", component: WireframeDashboard },
] as const;

type StepSlug = (typeof STEPS)[number]["slug"];

interface WireframeOnboardingViewProps {
  currentStep: StepSlug;
}

export function WireframeOnboardingView({ currentStep }: WireframeOnboardingViewProps): React.JSX.Element {
  const router = useRouter();

  const currentIndex = STEPS.findIndex((s) => s.slug === currentStep);
  const stepNumber = currentIndex + 1;
  const totalSteps = STEPS.length;

  const goToStep = (slug: StepSlug): void => {
    router.push(`/wireframe/onboarding/${slug}`);
  };

  const goToNext = (): void => {
    if (currentIndex < STEPS.length - 1) {
      goToStep(STEPS[currentIndex + 1].slug);
    }
  };

  // Skip team invite and go directly to dashboard
  const skipToAfterTeam = (): void => {
    goToStep("dashboard");
  };

  const CurrentStepComponent = STEPS[currentIndex]?.component;

  if (!CurrentStepComponent) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-gray-900">Step not found</h1>
          <button
            onClick={(): void => goToStep("signup")}
            className="mt-4 text-orange-500 hover:text-orange-600">
            Go to start
          </button>
        </div>
      </div>
    );
  }

  // Special handling for the invite decision step
  if (currentStep === "invite") {
    return (
      <WireframeInviteDecision
        step={stepNumber}
        totalSteps={totalSteps}
        onNext={goToNext}
        onSkip={skipToAfterTeam}
      />
    );
  }

  // Dashboard is the final step - no onNext needed
  if (currentStep === "dashboard") {
    return <WireframeDashboard step={stepNumber} totalSteps={totalSteps} />;
  }

  return <CurrentStepComponent step={stepNumber} totalSteps={totalSteps} onNext={goToNext} />;
}
