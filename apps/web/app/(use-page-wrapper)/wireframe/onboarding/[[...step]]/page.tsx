import { WireframeOnboardingView } from "@calcom/web/modules/wireframe/onboarding/wireframe-onboarding-view";
import { redirect } from "next/navigation";

const VALID_STEPS = [
  "signup",
  "role",
  "calendar",
  "availability",
  "event-type",
  "link",
  "invite",
  "team",
  "dashboard",
] as const;

type ValidStep = (typeof VALID_STEPS)[number];

function isValidStep(step: string): step is ValidStep {
  return VALID_STEPS.includes(step as ValidStep);
}

export default async function WireframeOnboardingPage({
  params,
}: {
  params: Promise<{ step?: string[] }>;
}): Promise<React.JSX.Element> {
  const resolvedParams = await params;
  const stepParam = resolvedParams.step?.[0];

  // Redirect to signup if no step provided
  if (!stepParam) {
    redirect("/wireframe/onboarding/signup");
  }

  // Redirect to signup if invalid step
  if (!isValidStep(stepParam)) {
    redirect("/wireframe/onboarding/signup");
  }

  return <WireframeOnboardingView currentStep={stepParam} />;
}
