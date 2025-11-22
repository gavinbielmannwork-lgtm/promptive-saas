'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface AcceptInviteClientProps {
    token: string;
    userExists: boolean;
    invitedEmail: string;
    isLoggedIn: boolean;
}

export default function AcceptInviteClient({ token, userExists, invitedEmail, isLoggedIn }: AcceptInviteClientProps) {
    const router = useRouter();
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleAccept = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/invitations/${token}/accept`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });

            if (res.ok) {
                router.push('/app'); // Redirect to dashboard on success
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to accept invitation.');
            }
        } catch (err) {
            setError('An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignupAndAccept = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        // 1. Create the user account
        try {
            const signupRes = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email: invitedEmail, password }),
            });

            if (!signupRes.ok) {
                const data = await signupRes.json();
                setError(data.error || 'Failed to create account.');
                setIsLoading(false);
                return;
            }

             // 2. Sign the new user in
            const signinRes = await signIn('credentials', {
                redirect: false,
                email: invitedEmail,
                password,
            });

            if (signinRes?.error) {
                setError('Login failed after signup. Please try logging in manually.');
                setIsLoading(false);
                return;
            }
            
            // 3. Accept the invitation
            await handleAccept();

        } catch (err) {
             setError('An unexpected error occurred during signup.');
             setIsLoading(false);
        }
    };

    if (isLoggedIn) {
        return (
            <div className="space-y-4">
                <Button onClick={handleAccept} disabled={isLoading} className="w-full">
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Join Workspace as {invitedEmail}
                </Button>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            </div>
        );
    }
    
    if (userExists) {
        return (
             <div className="space-y-4">
                <p className="text-center text-sm text-gray-600">
                    An account with <strong>{invitedEmail}</strong> already exists.
                </p>
                <Button onClick={() => signIn()} className="w-full" variant="outline">
                    Sign In to Accept
                </Button>
            </div>
        )
    }

    return (
        <form onSubmit={handleSignupAndAccept} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={invitedEmail} disabled className="bg-gray-100" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                    id="name" 
                    placeholder="Your Name" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    required 
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                    id="password" 
                    type="password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required 
                />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign Up & Join Workspace
            </Button>
        </form>
    );
}