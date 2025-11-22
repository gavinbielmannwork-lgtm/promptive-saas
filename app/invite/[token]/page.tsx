import { getServerSession } from 'next-auth';
import { db } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import AcceptInviteClient from './AcceptInviteClient';
import { Briefcase } from 'lucide-react';

async function getInvitationDetails(token: string) {
    const invitation = await db.invitation.findUnique({
        where: { token },
        include: {
            workspace: {
                select: { name: true },
            },
        },
    });

    if (!invitation) {
        return null;
    }
    
    const existingUser = await db.user.findUnique({
        where: { email: invitation.email },
    });

    return {
        invitation,
        userExists: !!existingUser,
    };
}


export default async function AcceptInvitationPage({ params }: { params: { token: string } }) {
    const session = await getServerSession(authOptions);
    const data = await getInvitationDetails(params.token);

    if (!data) {
        return notFound();
    }
    
    const { invitation, userExists } = data;

    if (session?.user?.email) {
        if (session.user.email.toLowerCase() !== invitation.email.toLowerCase()) {
            return (
                <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                    <div className="text-center">
                         <h1 className="text-2xl font-bold text-red-600">Invitation Mismatch</h1>
                        <p className="mt-2 text-gray-600">
                            This invitation is for <strong>{invitation.email}</strong>. <br/>
                            You are currently logged in as <strong>{session.user.email}</strong>. Please log out and try again.
                        </p>
                    </div>
                </div>
            )
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                <div className="flex flex-col space-y-2 text-center">
                    <Briefcase className="mx-auto h-8 w-8 text-blue-600" />
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Join {invitation.workspace.name} on Promptive
                    </h1>
                     <p className="text-sm text-gray-500">
                        You've been invited to collaborate.
                    </p>
                </div>

                <AcceptInviteClient 
                    token={params.token}
                    userExists={userExists}
                    invitedEmail={invitation.email}
                    isLoggedIn={!!session?.user}
                />
            </div>
        </div>
    );
}