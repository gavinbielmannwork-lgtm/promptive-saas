'use client';

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Subscription } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface BillingManagementProps {
    subscription: Subscription;
    stripeCustomerId: string | null;
    currentPlanId: string;
}

// Load the Stripe.js script
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY || ''
);

export default function BillingManagement({ subscription, stripeCustomerId, currentPlanId }: BillingManagementProps) {
    const [isLoading, setIsLoading] = useState(false);

    const handleManageBilling = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/stripe/portal-session', {
                method: 'POST',
            });
            const { url } = await response.json();
            window.location.href = url;
        } catch (error) {
            console.error("Error creating portal session:", error);
            setIsLoading(false);
        }
    };
    
    // In a real app, you would have logic to handle upgrades/downgrades
    // to different plans by creating a new Stripe Checkout session.
    // For simplicity, we are just showing a manage button.

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-4">Subscription Details</h2>
            <div className="space-y-3">
                <p><strong>Current Plan:</strong> <span className="capitalize">{currentPlanId}</span></p>
                <p><strong>Status:</strong> <span className="capitalize">{subscription.status.toLowerCase()}</span></p>
                <p>
                    <strong>Renews on:</strong>{" "}
                    {subscription.currentPeriodEnd 
                        ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
                        : "N/A"}
                </p>
            </div>
            <Button 
                onClick={handleManageBilling} 
                className="mt-6"
                disabled={isLoading}
            >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Manage Billing & Invoices
            </Button>
            <p className="text-xs text-gray-500 mt-2">
                You will be redirected to our secure payment partner, Stripe.
            </p>
        </div>
    );
}