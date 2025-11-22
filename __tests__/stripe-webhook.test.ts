import { POST } from '@/app/api/stripe/webhook/route';
import { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/db';

jest.mock('@/lib/db');

// We mock the Stripe library itself so we don't make real API calls during testing
const stripe = new Stripe('test_stripe_secret_key', { apiVersion: '2023-10-16' });

const createSignedRequest = (payload: any, secret: string): NextRequest => {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = stripe.webhooks.generateTestHeaderString({
    payload: JSON.stringify(payload),
    secret,
    timestamp,
  });

  return new NextRequest('http://localhost:3000/api/stripe/webhook', {
    method: 'POST',
    headers: { 'stripe-signature': signature },
    body: JSON.stringify(payload),
  });
};

describe('Stripe Webhook Handler', () => {
  it('should handle checkout.session.completed and create a subscription', async () => {
    const sessionCompletedEvent = {
      id: 'evt_test_webhook',
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_a1b2c3',
          customer: 'cus_123',
          subscription: 'sub_123',
          metadata: {
            workspaceId: 'workspace_abc',
            planId: 'plan_small',
          },
        },
      },
    };

    const mockedSubscriptionUpdate = db.subscription.update as jest.Mock;
    mockedSubscriptionUpdate.mockResolvedValue({ id: 'sub_xyz' });
    
    const req = createSignedRequest(sessionCompletedEvent, 'test_webhook_secret');
    const res = await POST(req);
    
    expect(res.status).toBe(200);
    expect(mockedSubscriptionUpdate).toHaveBeenCalledWith({
        where: { stripeSubscriptionId: 'sub_123' },
        data: { 
            status: 'ACTIVE', 
            stripeCustomerId: 'cus_123'
        },
    });
  });
});