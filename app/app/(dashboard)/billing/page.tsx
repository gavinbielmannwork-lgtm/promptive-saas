import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getWorkspace } from "@/lib/workspace";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import BillingManagement from "./BillingManagement";
import { CheckCircle2 } from "lucide-react";

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace?.subscription) {
    // This could happen if a subscription was cancelled and deleted
    // Or if the initial signup flow failed.
    return <div>Error: Subscription details not found.</div>;
  }

  const plans = await db.plan.findMany({
    orderBy: {
      price: 'asc'
    }
  });

  const currentPlan = plans.find(p => p.id === workspace.subscription?.planId);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Billing & Plans</h1>
      <p className="text-gray-500 mb-8">Manage your subscription and view plan options.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Plan Cards with Decoy Effect Layout */}
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-lg p-6 border ${plan.id === currentPlan?.id ? 'border-blue-500' : 'border-gray-200'} ${plan.isMostPopular ? 'border-blue-500 border-2' : ''}`}
          >
            {plan.isMostPopular && (
                <div className="text-center mb-4">
                    <span className="bg-blue-500 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase">Most Popular</span>
                </div>
            )}
            <h2 className="text-2xl font-bold text-center">{plan.name}</h2>
            <p className="text-4xl font-bold text-center my-4">${plan.price}<span className="text-lg font-normal text-gray-500">/mo</span></p>
            <ul className="space-y-3 mb-6">
                {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center">
                        <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <BillingManagement
            subscription={workspace.subscription}
            stripeCustomerId={workspace.subscription.stripeCustomerId}
            currentPlanId={currentPlan?.id || ''}
        />
      </div>
    </div>
  );
}